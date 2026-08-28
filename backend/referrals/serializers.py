from rest_framework import serializers
from .models import DoctorReferral

class DoctorReferralSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.full_name', read_only=True)
    from_doctor_name = serializers.CharField(source='from_doctor.user.full_name', read_only=True)
    to_doctor_name = serializers.CharField(source='to_doctor.user.full_name', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = DoctorReferral
        fields = [
            'id', 'patient', 'patient_name', 'from_doctor', 'from_doctor_name', 
            'to_doctor', 'to_doctor_name', 'department', 'department_name', 
            'reason', 'status', 'created_at'
        ]
