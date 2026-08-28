import pytest
from django.urls import reverse
from rest_framework import status
from .models import TelehealthSession

@pytest.mark.django_db
class TestTelehealthAPI:
    def test_sessions_auth(self, patient_client):
        url = reverse('telehealth-list')
        response = patient_client.get(url)
        assert response.status_code == status.HTTP_200_OK
