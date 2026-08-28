from django.contrib import admin
from .models import QueueEntry

@admin.register(QueueEntry)
class QueueEntryAdmin(admin.ModelAdmin):
    list_display = ['queue_number', 'queue_id', 'get_patient_name', 'get_doctor_name', 'status', 'arrival_time', 'estimated_waiting_time']
    list_filter = ['status', 'arrival_time', 'department']
    search_fields = ['queue_number', 'queue_id', 'patient__patient_id', 'doctor__doctor_id']
    readonly_fields = ['queue_id', 'arrival_time', 'created_at', 'updated_at']

    def get_patient_name(self, obj):
        return obj.patient.user.get_full_name() or obj.patient.user.username
    get_patient_name.short_description = 'Patient'

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.last_name}"
    get_doctor_name.short_description = 'Doctor'
