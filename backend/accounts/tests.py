import pytest
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status

User = get_user_model()

@pytest.mark.django_db
class TestAuthenticationAPI:

    def test_register_patient(self, api_client):
        url = reverse('auth_register')
        data = {
            "username": "new_patient",
            "email": "new_patient@test.com",
            "password": "testpassword123!",
            "password_confirm": "testpassword123!",
            "first_name": "New",
            "last_name": "Patient",
            "phone": "+919555512345",
            "role": "PATIENT",
            "gender": "FEMALE",
            "date_of_birth": "1995-08-20",
            "address": "456 New St, New City"
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert 'token' in response.data
        assert response.data['user']['username'] == 'new_patient'
        assert response.data['user']['role'] == 'PATIENT'
        
        # Verify database record
        user = User.objects.get(username="new_patient")
        assert hasattr(user, 'patient_profile')
        assert user.patient_profile.gender == 'FEMALE'
        assert user.patient_profile.patient_id == 'P-10001'

    def test_register_password_mismatch(self, api_client):
        url = reverse('auth_register')
        data = {
            "username": "mismatch_user",
            "password": "password123",
            "password_confirm": "password456",
            "role": "PATIENT"
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'password' in response.data

    def test_login_success(self, api_client, patient_user):
        patient_user.set_password("correctpass123")
        patient_user.save()

        url = reverse('auth_login')
        data = {
            "username": "test_patient",
            "password": "correctpass123"
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert 'token' in response.data
        assert response.data['user']['username'] == 'test_patient'

    def test_login_invalid_credentials(self, api_client, patient_user):
        patient_user.set_password("correctpass123")
        patient_user.save()

        url = reverse('auth_login')
        data = {
            "username": "test_patient",
            "password": "wrongpass123"
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'non_field_errors' in response.data

    def test_profile_retrieval_and_update(self, api_client, patient_user, patient_profile):
        api_client.force_authenticate(user=patient_user)
        
        # Get profile
        url = reverse('auth_profile')
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['username'] == 'test_patient'
        assert response.data['patient_profile']['gender'] == 'MALE'

        # Update profile
        data = {
            "first_name": "UpdatedName",
            "patient_profile": {
                "address": "Updated Street 999",
                "gender": "FEMALE"
            }
        }
        response = api_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['first_name'] == 'UpdatedName'
        assert response.data['patient_profile']['address'] == 'Updated Street 999'
        assert response.data['patient_profile']['gender'] == 'FEMALE'

    def test_change_password(self, api_client, patient_user):
        patient_user.set_password("oldpass123!")
        patient_user.save()
        api_client.force_authenticate(user=patient_user)

        url = reverse('auth_change_password')
        data = {
            "old_password": "oldpass123!",
            "new_password": "newpass12345!",
            "new_password_confirm": "newpass12345!"
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        
        # Verify login with new password
        api_client.force_authenticate(user=None)
        login_url = reverse('auth_login')
        login_response = api_client.post(login_url, {"username": "test_patient", "password": "newpass12345!"})
        assert login_response.status_code == status.HTTP_200_OK
