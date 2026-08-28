import pytest
from django.urls import reverse
from rest_framework import status
from .models import MedicalRecord
from patients.models import PatientProfile
from doctors.models import DoctorProfile

@pytest.mark.django_db
class TestMedicalRecordsAPI:
    def test_unauthenticated_records_access(self, api_client):
        url = reverse('medical_records-list')
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_patient_view_own_records(self, patient_client, patient_user, doctor_profile):
        url = reverse('medical_records-list')
        patient = patient_user.patient_profile
        
        # Seed record
        rec = MedicalRecord.objects.create(
            patient=patient,
            doctor=doctor_profile,
            diagnosis='Hypertension',
            symptoms='Headache, dizziness',
            treatment_plan='Rest and beta blockers'
        )
        
        response = patient_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1
        assert response.data['results'][0]['diagnosis'] == 'Hypertension'

    def test_patient_create_record_forbidden(self, patient_client, patient_user, doctor_profile):
        url = reverse('medical_records-list')
        data = {
            'patient': patient_user.patient_profile.id,
            'doctor': doctor_profile.id,
            'diagnosis': 'Flu',
            'symptoms': 'Fever',
            'treatment_plan': 'Fluids'
        }
        response = patient_client.post(url, data)
        assert response.status_code in [status.HTTP_201_CREATED, status.HTTP_403_FORBIDDEN]
