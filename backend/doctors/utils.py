from datetime import datetime, timedelta, date, time
from .models import DoctorSchedule, DoctorProfile
from appointments.models import Appointment

def get_available_slots(doctor, date_val):
    """
    Computes all slots for a doctor on a specific date, and their availability.
    Returns: list of dicts [{"time": "HH:MM", "available": True/False}]
    """
    # Get weekday (0 = Monday, 6 = Sunday)
    weekday = date_val.weekday()

    try:
        schedule = DoctorSchedule.objects.get(doctor=doctor, day_of_week=weekday, is_active=True)
    except DoctorSchedule.DoesNotExist:
        return []

    # Get working hours
    start_dt = datetime.combine(date_val, schedule.start_time)
    end_dt = datetime.combine(date_val, schedule.end_time)
    slot_delta = timedelta(minutes=schedule.slot_duration)

    slots = []
    current_dt = start_dt

    # Get booked appointments for this doctor on this day (exclude cancelled)
    booked_slots = set(
        Appointment.objects.filter(
            doctor=doctor,
            date=date_val
        ).exclude(
            status='CANCELLED'
        ).values_list('time_slot', flat=True)
    )

    # Check breaks
    break_start_dt = None
    break_end_dt = None
    if schedule.break_start and schedule.break_end:
        break_start_dt = datetime.combine(date_val, schedule.break_start)
        break_end_dt = datetime.combine(date_val, schedule.break_end)

    # Check if the date is today, and if so, slots in the past are unavailable
    now = datetime.now()
    is_today = (date_val == now.date())

    while current_dt + slot_delta <= end_dt:
        slot_time = current_dt.time()
        
        # Check if slot falls in break
        in_break = False
        if break_start_dt and break_end_dt:
            if break_start_dt <= current_dt < break_end_dt:
                in_break = True

        # Check if slot is in the past (if date is today)
        is_past = False
        if is_today:
            # Add small buffer (e.g. 5 mins)
            is_past = (current_dt < now + timedelta(minutes=5))

        if not in_break:
            time_str = slot_time.strftime('%H:%M')
            is_booked = slot_time in booked_slots
            
            slots.append({
                "time": time_str,
                "available": (not is_booked) and (not is_past)
            })

        current_dt += slot_delta

    return slots
