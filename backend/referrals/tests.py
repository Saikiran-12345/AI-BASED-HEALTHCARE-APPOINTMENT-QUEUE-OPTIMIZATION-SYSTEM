import pytest
from django.urls import reverse
from rest_framework import status
from .models import DoctorReferral

@pytest.mark.django_db
class TestReferralsAPI:
    def test_referrals_listing(self, patient_client, patient_user, doctor_profile, department_profile):
        url = reverse('referrals-list')
        patient = patient_user.patient_profile
        
        DoctorReferral.objects.create(
            patient=patient,
            from_doctor=doctor_profile,
            to_doctor=doctor_profile,
            department=department_profile,
            reason='Specialist consult needed',
            status='PENDING'
        )
        
        response = patient_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['reason'] == 'Specialist consult needed'
