from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from patients.models import PatientProfile
from doctors.models import DoctorProfile
from departments.models import Department

User = get_user_model()

class PatientProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientProfile
        fields = ['patient_id', 'date_of_birth', 'gender', 'address', 'emergency_contact_name', 'emergency_contact_phone', 'registration_date']
        read_only_fields = ['patient_id', 'registration_date']


class DoctorProfileSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)

    class Meta:
        model = DoctorProfile
        fields = ['doctor_id', 'department', 'department_name', 'department_code', 'specialization', 'experience_years', 'status']
        read_only_fields = ['doctor_id']


class UserSerializer(serializers.ModelSerializer):
    patient_profile = PatientProfileSerializer(required=False, read_only=True)
    doctor_profile = DoctorProfileSerializer(required=False, read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name', 'role', 'phone', 'patient_profile', 'doctor_profile']
        read_only_fields = ['id', 'role']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class RegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True, required=True)
    
    # Optional patient details to collect on signup
    date_of_birth = serializers.DateField(required=False, write_only=True, allow_null=True)
    gender = serializers.ChoiceField(choices=PatientProfile.GENDER_CHOICES, required=False, write_only=True, default='MALE')
    address = serializers.CharField(required=False, write_only=True, allow_blank=True, allow_null=True)
    emergency_contact_name = serializers.CharField(required=False, write_only=True, allow_blank=True, allow_null=True)
    emergency_contact_phone = serializers.CharField(required=False, write_only=True, allow_blank=True, allow_null=True)
    
    # Optional doctor details if admin registers a doctor
    department_code = serializers.CharField(required=False, write_only=True, allow_null=True)
    specialization = serializers.CharField(required=False, write_only=True, allow_blank=True, allow_null=True)
    experience_years = serializers.IntegerField(required=False, write_only=True, default=0)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm', 'first_name', 'last_name', 'phone', 'role',
            'date_of_birth', 'gender', 'address', 'emergency_contact_name', 'emergency_contact_phone',
            'department_code', 'specialization', 'experience_years'
        ]

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('password_confirm'):
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        # Extract write-only profile parameters
        password = validated_data.pop('password')
        validated_data.pop('password_confirm')
        
        dob = validated_data.pop('date_of_birth', None)
        gender = validated_data.pop('gender', 'MALE')
        address = validated_data.pop('address', '')
        emergency_contact_name = validated_data.pop('emergency_contact_name', '')
        emergency_contact_phone = validated_data.pop('emergency_contact_phone', '')
        
        dept_code = validated_data.pop('department_code', None)
        spec = validated_data.pop('specialization', '')
        exp = validated_data.pop('experience_years', 0)

        role = validated_data.get('role', User.PATIENT)

        with transaction.atomic():
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data.get('email', ''),
                first_name=validated_data.get('first_name', ''),
                last_name=validated_data.get('last_name', ''),
                phone=validated_data.get('phone', ''),
                role=role
            )
            user.set_password(password)
            user.save()

            # Create specific profile based on role
            if role == User.PATIENT:
                PatientProfile.objects.create(
                    user=user,
                    date_of_birth=dob,
                    gender=gender,
                    address=address,
                    emergency_contact_name=emergency_contact_name,
                    emergency_contact_phone=emergency_contact_phone
                )
            elif role == User.DOCTOR:
                if not dept_code:
                    raise serializers.ValidationError({"department_code": "Doctors must be assigned to a department."})
                try:
                    dept = Department.objects.get(code=dept_code)
                except Department.DoesNotExist:
                    raise serializers.ValidationError({"department_code": f"Department with code '{dept_code}' does not exist."})

                DoctorProfile.objects.create(
                    user=user,
                    department=dept,
                    specialization=spec,
                    experience_years=exp,
                    status='ACTIVE'
                )
            # Receptionists and Admins do not require separate database profiles for this project.

        return user


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(required=True)

    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('new_password_confirm'):
            raise serializers.ValidationError({"new_password": "Passwords do not match."})
        return attrs
