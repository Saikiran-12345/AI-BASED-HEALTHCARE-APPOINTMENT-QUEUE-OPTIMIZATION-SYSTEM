import pytest
from django.urls import reverse
from rest_framework import status
from .models import LabTestOrder

@pytest.mark.django_db
class TestLabTestsAPI:
    def test_lab_order_list(self, patient_client, patient_user, doctor_profile):
        url = reverse('lab_tests-list')
        patient = patient_user.patient_profile
        
        LabTestOrder.objects.create(
            patient=patient,
            doctor=doctor_profile,
            test_name='Complete Blood Count',
            instructions='Fast for 12 hours'
        )
        
        response = patient_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['test_name'] == 'Complete Blood Count'
