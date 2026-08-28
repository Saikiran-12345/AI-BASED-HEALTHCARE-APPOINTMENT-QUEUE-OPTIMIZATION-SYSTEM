import pytest
from datetime import date, time
from django.urls import reverse
from rest_framework import status
from appointments.models import Appointment
from queues.models import QueueEntry

@pytest.mark.django_db
class TestQueuesAPI:

    def test_patient_check_in_and_flow(self, api_client, receptionist_user, patient_profile, doctor_profile, doctor_schedule):
        # Create an appointment for today
        today = date.today()
        appt = Appointment.objects.create(
            patient=patient_profile,
            doctor=doctor_profile,
            department=doctor_profile.department,
            date=today,
            time_slot=time(9, 30),
            status='SCHEDULED'
        )

        api_client.force_authenticate(user=receptionist_user)
        
        # 1. Check in (Arrived)
        url = reverse('queue-check-in')
        response = api_client.post(url, {"appointment": appt.id}, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['status'] == 'WAITING'
        assert response.data['queue_number'] == 'Q-001'
        assert response.data['position'] == 1
        
        queue_entry_id = response.data['id']
        
        # Verify appointment updated to ARRIVED
        appt.refresh_from_db()
        assert appt.status == 'ARRIVED'

        # 2. Call next patient
        call_url = reverse('queue-call-next', args=[queue_entry_id])
        response = api_client.post(call_url, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'CALLED'
        
        appt.refresh_from_db()
        assert appt.status == 'IN_QUEUE'

        # 3. Start consultation
        start_url = reverse('queue-start-consultation', args=[queue_entry_id])
        response = api_client.post(start_url, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'IN_PROGRESS'
        assert response.data['start_time'] is not None
        
        appt.refresh_from_db()
        assert appt.status == 'IN_PROGRESS'

        # 4. Complete consultation
        complete_url = reverse('queue-complete-consultation', args=[queue_entry_id])
        response = api_client.post(complete_url, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'COMPLETED'
        assert response.data['end_time'] is not None
        
        appt.refresh_from_db()
        assert appt.status == 'COMPLETED'
