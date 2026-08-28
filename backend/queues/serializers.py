from rest_framework import serializers
from .models import QueueEntry
from appointments.serializers import AppointmentSerializer

class QueueEntrySerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.user.get_full_name', read_only=True)
    patient_id_code = serializers.CharField(source='patient.patient_id', read_only=True)
    doctor_name = serializers.SerializerMethodField(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    appointment_details = AppointmentSerializer(source='appointment', read_only=True)
    
    patients_ahead = serializers.SerializerMethodField(read_only=True)
    position = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = QueueEntry
        fields = [
            'id', 'queue_id', 'appointment', 'appointment_details', 'patient', 'patient_name', 'patient_id_code',
            'doctor', 'doctor_name', 'department', 'department_name', 'queue_number', 
            'arrival_time', 'start_time', 'end_time', 'status', 
            'estimated_waiting_time', 'ml_estimated_waiting_time', 'patients_ahead', 'position', 'created_at'
        ]
        read_only_fields = ['queue_id', 'queue_number', 'arrival_time', 'start_time', 'end_time', 'created_at']

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.get_full_name() or obj.doctor.user.username}"

    def get_patients_ahead(self, obj):
        if obj.status not in ['WAITING', 'CALLED']:
            return 0
        
        # Count active patients ahead of this one for the same doctor today
        today = obj.arrival_time.date()
        ahead_count = QueueEntry.objects.filter(
            doctor=obj.doctor,
            arrival_time__date=today,
            status='WAITING',
            arrival_time__lt=obj.arrival_time
        ).count()
        
        # Also include currently CALLED patient if any
        called_count = QueueEntry.objects.filter(
            doctor=obj.doctor,
            arrival_time__date=today,
            status='CALLED',
            arrival_time__lt=obj.arrival_time
        ).count()

        return ahead_count + called_count

    def get_position(self, obj):
        if obj.status not in ['WAITING', 'CALLED']:
            return 0
        return self.get_patients_ahead(obj) + 1
