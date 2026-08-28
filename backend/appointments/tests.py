import pytest
from datetime import date, time, timedelta
from django.urls import reverse
from rest_framework import status
from appointments.models import Appointment
from patients.models import PatientProfile
from doctors.models import DoctorProfile

@pytest.mark.django_db
class TestAppointmentsAPI:

    def test_get_slots_available(self, api_client, patient_user, doctor_profile, doctor_schedule):
        api_client.force_authenticate(user=patient_user)
        
        # Test getting slots for next Monday
        today = date.today()
        # Find next Monday (day 0)
        days_ahead = 0 - today.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        next_monday = today + timedelta(days=days_ahead)

        url = reverse('appointment-slots')
        response = api_client.get(url, {"doctor": doctor_profile.id, "date": next_monday.strftime('%Y-%m-%d')})
        
        assert response.status_code == status.HTTP_200_OK
        # slots should contain list of time slots
        assert len(response.data) > 0
        assert response.data[0]['time'] == '09:00'
        assert response.data[0]['available'] is True

    def test_book_appointment_success(self, api_client, patient_user, patient_profile, doctor_profile, doctor_schedule):
        api_client.force_authenticate(user=patient_user)
        
        today = date.today()
        days_ahead = 0 - today.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        next_monday = today + timedelta(days=days_ahead)

        url = reverse('appointment-list')
        data = {
            "doctor": doctor_profile.id,
            "patient": patient_profile.id,
            "date": next_monday.strftime('%Y-%m-%d'),
            "time_slot": "09:20",
            "appointment_type": "NEW",
            "reason": "Test checkup"
        }
        
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['status'] == 'SCHEDULED'
        assert response.data['appointment_id'] == 'A-10001'

    def test_double_booking_prevention(self, api_client, patient_user, patient_profile, doctor_profile, doctor_schedule):
        # Book the slot first
        today = date.today()
        days_ahead = 0 - today.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        next_monday = today + timedelta(days=days_ahead)
        
        Appointment.objects.create(
            patient=patient_profile,
            doctor=doctor_profile,
            department=doctor_profile.department,
            date=next_monday,
            time_slot=time(9, 0),
            status='SCHEDULED'
        )

        # Try to book the same slot
        api_client.force_authenticate(user=patient_user)
        url = reverse('appointment-list')
        data = {
            "doctor": doctor_profile.id,
            "patient": patient_profile.id,
            "date": next_monday.strftime('%Y-%m-%d'),
            "time_slot": "09:00",
            "appointment_type": "NEW",
            "reason": "Secondary checkup"
        }
        
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'time_slot' in response.data or 'non_field_errors' in response.data

    def test_cancel_appointment(self, api_client, patient_user, patient_profile, doctor_profile, doctor_schedule):
        today = date.today()
        days_ahead = 0 - today.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        next_monday = today + timedelta(days=days_ahead)
        
        appt = Appointment.objects.create(
            patient=patient_profile,
            doctor=doctor_profile,
            department=doctor_profile.department,
            date=next_monday,
            time_slot=time(10, 0),
            status='SCHEDULED'
        )

        api_client.force_authenticate(user=patient_user)
        url = reverse('appointment-cancel', args=[appt.id])
        response = api_client.post(url, {"cancellation_reason": "Not feeling well"}, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'CANCELLED'
        assert response.data['cancellation_reason'] == "Not feeling well"
