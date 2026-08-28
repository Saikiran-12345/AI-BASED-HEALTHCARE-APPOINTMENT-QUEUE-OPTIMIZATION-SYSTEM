import os
import joblib
import logging
import numpy as np
from datetime import datetime, date
from django.conf import settings
from django.db.models import Count
from patients.models import PatientProfile
from appointments.models import Appointment
from queues.models import QueueEntry
from doctors.models import DoctorSchedule

logger = logging.getLogger('healthqueue')

# Path directories for ML models
MODELS_DIR = os.path.join(settings.BASE_DIR, 'ml', 'models')

def load_ml_model(filename):
    """
    Safely loads a joblib serialized ML model.
    """
    filepath = os.path.join(MODELS_DIR, filename)
    if os.path.exists(filepath):
        try:
            return joblib.load(filepath)
        except Exception as e:
            logger.error(f"Error loading model {filename}: {str(e)}")
            return None
    logger.warning(f"Model file {filename} does not exist. Fallback rules will be used.")
    return None


def predict_waiting_time(queue_entry):
    """
    Predicts waiting time in minutes for a queue entry.
    Falls back to rule-based estimate: Position * Doctor Slot Duration.
    """
    model = load_ml_model('waiting_time_model.joblib')
    
    # Calculate features
    today = timezone_date_or_now(queue_entry.arrival_time)
    
    # queue_position
    pos = QueueEntry.objects.filter(
        doctor=queue_entry.doctor,
        arrival_time__date=today,
        status__in=['WAITING', 'CALLED'],
        arrival_time__lt=queue_entry.arrival_time
    ).count()

    # current_queue_size
    q_size = QueueEntry.objects.filter(
        doctor=queue_entry.doctor,
        arrival_time__date=today,
        status__in=['WAITING', 'CALLED']
    ).count()

    # avg_consultation_time (from doctor's schedule)
    weekday = today.weekday()
    try:
        schedule = DoctorSchedule.objects.get(doctor=queue_entry.doctor, day_of_week=weekday, is_active=True)
        slot_duration = schedule.slot_duration
    except DoctorSchedule.DoesNotExist:
        slot_duration = 15

    # hour_of_day
    hour_val = queue_entry.arrival_time.hour

    # doctor_experience
    doc_exp = queue_entry.doctor.experience_years

    # department_load (all checkins for department today)
    dept_load = QueueEntry.objects.filter(
        department=queue_entry.department,
        arrival_time__date=today
    ).count()

    features = [
        pos,          # queue_position
        q_size,       # current_queue_size
        slot_duration, # avg_consultation_time
        hour_val,     # hour_of_day
        weekday,      # day_of_week
        doc_exp,      # doctor_experience
        dept_load     # department_load
    ]

    rule_estimate = pos * slot_duration

    if model:
        try:
            # Predict
            pred = model.predict([features])[0]
            # Log prediction
            from ml.models import MLPrediction
            MLPrediction.objects.create(
                prediction_type='WAITING_TIME',
                input_features={
                    "queue_position": pos,
                    "current_queue_size": q_size,
                    "slot_duration": slot_duration,
                    "hour": hour_val,
                    "day_of_week": weekday,
                    "doctor_experience": doc_exp,
                    "department_load": dept_load
                },
                prediction_output={"predicted_waiting_time": round(float(pred), 1)},
                actual_outcome=None
            )
            return max(0, int(round(pred)))
        except Exception as e:
            logger.error(f"Waiting-time model inference failed: {str(e)}. Using fallback.")
            return rule_estimate
    else:
        return rule_estimate


def predict_cancellation(appointment):
    """
    Predicts the probability of cancellation/no-show for an appointment.
    Returns: dict {"probability": float, "risk": "LOW"|"MEDIUM"|"HIGH", "method": "ML"|"Fallback"}
    """
    model = load_ml_model('cancellation_model.joblib')

    # 1. Lead time (days between booking date and creation date)
    lead_time = (appointment.date - appointment.created_at.date()).days if appointment.created_at else 1
    lead_time = max(0, lead_time)

    # 2. Appointment type (0=NEW, 1=FOLLOW_UP, 2=GENERAL)
    type_map = {'NEW': 0, 'FOLLOW_UP': 1, 'GENERAL': 2}
    appt_type = type_map.get(appointment.appointment_type, 0)

    # 3. Day of week and hour
    day = appointment.date.weekday()
    hour = appointment.time_slot.hour

    # 4. Previous cancellations/no-shows
    prev_no_shows = Appointment.objects.filter(
        patient=appointment.patient,
        status__in=['CANCELLED', 'NO_SHOW']
    ).count()

    # 5. Patient age
    patient_age = 35  # Default
    if appointment.patient.date_of_birth:
        patient_age = (appointment.date - appointment.patient.date_of_birth).days // 365
        patient_age = max(1, patient_age)

    features = [
        lead_time,
        appt_type,
        day,
        hour,
        prev_no_shows,
        patient_age
    ]

    # Fallback Rule:
    # Estimate cancellation risk based on simple parameters
    risk_score = 0.05 + (0.015 * lead_time) + (0.2 * prev_no_shows)
    risk_score = min(0.95, risk_score)

    def get_risk_label(prob):
        if prob < 0.25:
            return "LOW"
        elif prob < 0.60:
            return "MEDIUM"
        else:
            return "HIGH"

    if model:
        try:
            prob = model.predict_proba([features])[0][1]
            risk = get_risk_label(prob)
            
            # Log prediction
            from ml.models import MLPrediction
            MLPrediction.objects.create(
                prediction_type='CANCELLATION',
                input_features={
                    "lead_time_days": lead_time,
                    "appointment_type": appt_type,
                    "day_of_week": day,
                    "hour": hour,
                    "previous_no_shows": prev_no_shows,
                    "patient_age": patient_age
                },
                prediction_output={"cancellation_probability": float(prob), "risk": risk}
            )
            return {"probability": round(float(prob), 3), "risk": risk, "method": "ML"}
        except Exception as e:
            logger.error(f"Cancellation model inference failed: {str(e)}. Using fallback.")
            return {"probability": round(risk_score, 3), "risk": get_risk_label(risk_score), "method": "Rule-based Fallback"}
    else:
        return {"probability": round(risk_score, 3), "risk": get_risk_label(risk_score), "method": "Rule-based Fallback"}


def predict_queue_load(date_val, active_doctors):
    """
    Predicts the total patient queue load (patient count) expected on a date.
    """
    model = load_ml_model('queue_load_model.joblib')

    day = date_val.weekday()
    month = date_val.month
    
    # 5% chance of holiday (simulate rule-based or database check)
    is_holiday = 1 if day == 6 else 0  # Sunday is a holiday here

    features = [
        day,
        month,
        active_doctors,
        is_holiday
    ]

    # Fallback Rule
    if day == 6:
        rule_estimate = random_fallback_load(0, 3)
    else:
        rule_estimate = int(15 + active_doctors * 5 - day * 2 - (is_holiday * 20))
        rule_estimate = max(0, rule_estimate)

    if model:
        try:
            pred = model.predict([features])[0]
            
            # Log prediction
            from ml.models import MLPrediction
            MLPrediction.objects.create(
                prediction_type='QUEUE_LOAD',
                input_features={
                    "day_of_week": day,
                    "month": month,
                    "active_doctors": active_doctors,
                    "is_holiday": is_holiday
                },
                prediction_output={"predicted_patient_count": round(float(pred), 1)}
            )
            return max(0, int(round(pred)))
        except Exception as e:
            logger.error(f"Queue load model inference failed: {str(e)}. Using fallback.")
            return rule_estimate
    else:
        return rule_estimate


# Helper functions to avoid timezone issues or random errors
def timezone_date_or_now(dt):
    if dt:
        try:
            return dt.date()
        except AttributeError:
            return dt
    return date.today()

def random_fallback_load(low, high):
    # Deterministic fallback based on day of month to avoid random test assertions
    return (date.today().day % (high - low + 1)) + low
