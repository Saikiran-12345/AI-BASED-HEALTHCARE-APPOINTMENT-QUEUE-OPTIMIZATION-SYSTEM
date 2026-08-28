from rest_framework import serializers
from datetime import datetime, date, time
from .models import Appointment
from patients.models import PatientProfile
from doctors.models import DoctorProfile
from doctors.utils import get_available_slots
from audit.utils import log_action

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.get_full_name', read_only=True)
    patient_phone = serializers.CharField(source='patient.user.phone', read_only=True)
    patient_id_code = serializers.CharField(source='patient.patient_id', read_only=True)
    
    doctor_name = serializers.SerializerMethodField(read_only=True)
    doctor_specialization = serializers.CharField(source='doctor.specialization', read_only=True)
    
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id', 'appointment_id', 'patient', 'patient_name', 'patient_phone', 'patient_id_code',
            'doctor', 'doctor_name', 'doctor_specialization', 
            'department', 'department_name', 'department_code', 
            'date', 'time_slot', 'appointment_type', 'status', 
            'reason', 'cancellation_reason', 'created_at', 'updated_at'
        ]
        read_only_fields = ['appointment_id', 'created_at', 'updated_at']

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.get_full_name() or obj.doctor.user.username}"


class AppointmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ['doctor', 'patient', 'date', 'time_slot', 'appointment_type', 'reason']
        extra_kwargs = {
            'patient': {'required': False},  # Autocomplete for patient
        }

    def validate_date(self, value):
        if value < date.today():
            raise serializers.ValidationError("Cannot book appointments in the past.")
        return value

    def validate(self, data):
        doctor = data['doctor']
        date_val = data['date']
        time_slot = data['time_slot']

        # Ensure doctor is active
        if doctor.status != 'ACTIVE':
            raise serializers.ValidationError({"doctor": "This doctor is currently unavailable (inactive/on leave)."})

        # Get available slots and check if the requested time is valid and available
        slots = get_available_slots(doctor, date_val)
        if not slots:
            raise serializers.ValidationError({"date": "This doctor has no working schedule for the selected date."})

        time_str = time_slot.strftime('%H:%M')
        slot_found = False
        slot_available = False

        for slot in slots:
            if slot['time'] == time_str:
                slot_found = True
                slot_available = slot['available']
                break

        if not slot_found:
            raise serializers.ValidationError({"time_slot": f"Requested time {time_str} is not a valid schedule slot for this doctor."})
        
        if not slot_available:
            raise serializers.ValidationError({"time_slot": f"Requested slot at {time_str} is already booked or is in the past."})

        return data

    def create(self, validated_data):
        # Auto-fill department from doctor
        doctor = validated_data['doctor']
        validated_data['department'] = doctor.department

        # Auto-fill patient from current user if they are a Patient
        request = self.context.get('request')
        if request and request.user.role == 'PATIENT':
            try:
                patient_profile = PatientProfile.objects.get(user=request.user)
                validated_data['patient'] = patient_profile
            except PatientProfile.DoesNotExist:
                raise serializers.ValidationError({"patient": "Logged in patient profile does not exist."})
        
        if 'patient' not in validated_data:
            raise serializers.ValidationError({"patient": "Patient profile must be specified."})

        return super().create(validated_data)


class AppointmentRescheduleSerializer(serializers.Serializer):
    date = serializers.DateField(required=True)
    time_slot = serializers.TimeField(required=True)

    def validate_date(self, value):
        if value < date.today():
            raise serializers.ValidationError("Cannot reschedule to a date in the past.")
        return value

    def validate_slot(self, doctor, date_val, time_slot):
        # Check doctor active
        if doctor.status != 'ACTIVE':
            raise serializers.ValidationError({"doctor": "This doctor is currently inactive/on leave."})

        slots = get_available_slots(doctor, date_val)
        if not slots:
            raise serializers.ValidationError({"date": "This doctor has no working schedule for the selected date."})

        time_str = time_slot.strftime('%H:%M')
        slot_found = False
        slot_available = False

        for slot in slots:
            if slot['time'] == time_str:
                slot_found = True
                slot_available = slot['available']
                break

        if not slot_found:
            raise serializers.ValidationError({"time_slot": f"Time slot {time_str} is invalid for this doctor."})
        
        if not slot_available:
            raise serializers.ValidationError({"time_slot": f"Time slot {time_str} is already booked or is in the past."})


class AppointmentCancelSerializer(serializers.Serializer):
    cancellation_reason = serializers.CharField(required=True, allow_blank=False)
