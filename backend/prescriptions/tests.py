import pytest
from django.urls import reverse
from rest_framework import status
from .models import Prescription

@pytest.mark.django_db
class TestPrescriptionsAPI:
    def test_list_prescriptions(self, patient_client, patient_user, doctor_profile):
        url = reverse('prescriptions-list')
        patient = patient_user.patient_profile
        
        Prescription.objects.create(
            patient=patient,
            doctor=doctor_profile,
            medication_name='Amoxicillin',
            dosage='500mg',
            frequency='TID',
            duration='7 Days',
            refills_allowed=1
        )
        
        response = patient_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['medication_name'] == 'Amoxicillin'
