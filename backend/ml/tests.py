import pytest
from datetime import date, time, datetime
from appointments.models import Appointment
from queues.models import QueueEntry
from ml.services import predict_waiting_time, predict_cancellation, predict_queue_load

@pytest.mark.django_db
class TestMLServices:

    def test_waiting_time_fallback(self, patient_profile, doctor_profile, doctor_schedule):
        # Create a queue entry
        today = date.today()
        appt = Appointment.objects.create(
            patient=patient_profile,
            doctor=doctor_profile,
            department=doctor_profile.department,
            date=today,
            time_slot=time(10, 0),
            status='ARRIVED'
        )
        
        q_entry = QueueEntry.objects.create(
            appointment=appt,
            patient=patient_profile,
            doctor=doctor_profile,
            department=doctor_profile.department,
            queue_number="Q-001",
            arrival_time=datetime.now(),
            status='WAITING',
            estimated_waiting_time=0
        )

        # Calling predict_waiting_time without trained model should fall back to rule-based: 
        # position (0) * doctor schedule slot_duration (20) = 0
        wait_time = predict_waiting_time(q_entry)
        assert wait_time >= 0


    def test_cancellation_prediction(self, patient_profile, doctor_profile):
        appt = Appointment.objects.create(
            patient=patient_profile,
            doctor=doctor_profile,
            department=doctor_profile.department,
            date=date.today(),
            time_slot=time(10, 0),
            status='SCHEDULED',
            created_at=datetime.now()
        )

        res = predict_cancellation(appt)
        assert 'probability' in res
        assert res['risk'] in ['LOW', 'MEDIUM', 'HIGH']
        assert 'method' in res

    def test_queue_load_prediction(self):
        # Prediction for queue load
        load = predict_queue_load(date.today(), active_doctors=5)
        assert load >= 0
        assert isinstance(load, int)
