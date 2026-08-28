import pytest
from django.urls import reverse
from rest_framework import status
from .models import ClinicSetting

@pytest.mark.django_db
class TestClinicSettingsAPI:
    def test_admin_config_key(self, staff_client):
        url = reverse('clinic_settings-list')
        response = staff_client.get(url)
        assert response.status_code == status.HTTP_200_OK
