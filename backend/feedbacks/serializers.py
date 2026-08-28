from rest_framework import serializers
from .models import PatientFeedback

class PatientFeedbackSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.CharField(source='doctor.user.full_name', read_only=True)

    class Meta:
        model = PatientFeedback
        fields = [
            'id', 'patient', 'patient_name', 'doctor', 'doctor_name', 
            'rating', 'comments', 'anonymous', 'created_at'
        ]

    def get_patient_name(self, obj):
        if obj.anonymous:
            return 'Anonymous'
        return obj.patient.user.full_name
