import pytest
from django.urls import reverse
from rest_framework import status
from .models import PatientFeedback

@pytest.mark.django_db
class TestFeedbacksAPI:
    def test_feedback_submit(self, patient_client, patient_user, doctor_profile):
        url = reverse('feedbacks-list')
        patient = patient_user.patient_profile
        
        data = {
            'patient': patient.id,
            'doctor': doctor_profile.id,
            'rating': 5,
            'comments': 'Great treatment, highly professional.',
            'anonymous': False
        }
        response = patient_client.post(url, data)
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['rating'] == 5
