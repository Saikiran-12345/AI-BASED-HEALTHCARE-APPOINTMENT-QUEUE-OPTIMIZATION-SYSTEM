from rest_framework import serializers
from .models import TelehealthSession

class TelehealthSessionSerializer(serializers.ModelSerializer):
    appointment_code = serializers.CharField(source='appointment.appointment_id', read_only=True)
    patient_name = serializers.CharField(source='appointment.patient.user.full_name', read_only=True)
    doctor_name = serializers.CharField(source='appointment.doctor.user.full_name', read_only=True)

    class Meta:
        model = TelehealthSession
        fields = [
            'id', 'appointment', 'appointment_code', 'patient_name', 'doctor_name', 
            'meeting_link', 'status', 'started_at', 'ended_at', 'notes'
        ]
