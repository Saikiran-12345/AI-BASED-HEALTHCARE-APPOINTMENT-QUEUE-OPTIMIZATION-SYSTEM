import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from departments.models import Department
from patients.models import PatientProfile
from doctors.models import DoctorProfile, DoctorSchedule
from datetime import time

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def test_password():
    return "testpass123"


@pytest.fixture
def patient_user(db, test_password):
    return User.objects.create_user(
        username="test_patient",
        email="patient@test.com",
        first_name="Test",
        last_name="Patient",
        role=User.PATIENT,
        phone="+919999999999"
    )


@pytest.fixture
def doctor_user(db, test_password):
    return User.objects.create_user(
        username="test_doctor",
        email="doctor@test.com",
        first_name="Test",
        last_name="Doctor",
        role=User.DOCTOR,
        phone="+918888888888"
    )


@pytest.fixture
def receptionist_user(db, test_password):
    return User.objects.create_user(
        username="test_receptionist",
        email="receptionist@test.com",
        first_name="Test",
        last_name="Receptionist",
        role=User.RECEPTIONIST,
        phone="+917777777777"
    )


@pytest.fixture
def admin_user(db, test_password):
    return User.objects.create_user(
        username="test_admin",
        email="admin@test.com",
        first_name="Test",
        last_name="Admin",
        role=User.ADMIN,
        phone="+916666666666"
    )


@pytest.fixture
def department(db):
    return Department.objects.create(
        code="TEST",
        name="Test Department",
        description="This is a test department.",
        is_active=True
    )


@pytest.fixture
def patient_profile(patient_user):
    from datetime import date
    return PatientProfile.objects.create(
        user=patient_user,
        date_of_birth=date(1990, 5, 15),
        gender="MALE",
        address="123 Test St, Test City",
        emergency_contact_name="Emergency Person",
        emergency_contact_phone="+911111111111"
    )


@pytest.fixture
def doctor_profile(doctor_user, department):
    return DoctorProfile.objects.create(
        user=doctor_user,
        department=department,
        specialization="General Testology",
        experience_years=10,
        status="ACTIVE"
    )


@pytest.fixture
def doctor_schedule(doctor_profile):
    return DoctorSchedule.objects.create(
        doctor=doctor_profile,
        day_of_week=0,  # Monday
        start_time=time(9, 0),
        end_time=time(17, 0),
        slot_duration=20,
        break_start=time(13, 0),
        break_end=time(14, 0),
        max_appointments=20,
        is_active=True
    )


@pytest.fixture
def patient_client(api_client, patient_user, patient_profile):
    api_client.force_authenticate(user=patient_user)
    return api_client


@pytest.fixture
def doctor_client(api_client, doctor_user, doctor_profile):
    api_client.force_authenticate(user=doctor_user)
    return api_client


@pytest.fixture
def receptionist_client(api_client, receptionist_user):
    api_client.force_authenticate(user=receptionist_user)
    return api_client


@pytest.fixture
def staff_client(api_client, admin_user):
    api_client.force_authenticate(user=admin_user)
    return api_client


@pytest.fixture
def department_profile(department):
    return department
