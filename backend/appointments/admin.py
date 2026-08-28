from django.contrib import admin
from .models import Appointment

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ['appointment_id', 'get_patient_name', 'get_doctor_name', 'date', 'time_slot', 'status']
    list_filter = ['status', 'date', 'appointment_type', 'department']
    search_fields = ['appointment_id', 'patient__patient_id', 'patient__user__last_name', 'doctor__doctor_id', 'doctor__user__last_name']
    readonly_fields = ['appointment_id', 'created_at', 'updated_at']

    def get_patient_name(self, obj):
        return obj.patient.user.get_full_name() or obj.patient.user.username
    get_patient_name.short_description = 'Patient'

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.last_name}"
    get_doctor_name.short_description = 'Doctor'
