from rest_framework import serializers
from .models import LabTestOrder, LabTestResult

class LabTestResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabTestResult
        fields = '__all__'

class LabTestOrderSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.full_name', read_only=True)
    result = LabTestResultSerializer(read_only=True)

    class Meta:
        model = LabTestOrder
        fields = [
            'id', 'patient', 'patient_name', 'doctor', 'doctor_name', 
            'test_name', 'instructions', 'status', 'ordered_date', 'result'
        ]
