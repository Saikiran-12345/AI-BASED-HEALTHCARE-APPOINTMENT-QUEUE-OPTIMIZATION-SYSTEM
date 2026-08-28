from django.contrib import admin
from .models import DoctorProfile, DoctorSchedule

@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ['doctor_id', 'get_doctor_name', 'department', 'specialization', 'experience_years', 'status']
    list_filter = ['status', 'department', 'experience_years']
    search_fields = ['doctor_id', 'user__username', 'user__first_name', 'user__last_name', 'specialization']
    readonly_fields = ['doctor_id']

    def get_doctor_name(self, obj):
        return f"Dr. {obj.user.get_full_name() or obj.user.username}"
    get_doctor_name.short_description = 'Doctor Name'


@admin.register(DoctorSchedule)
class DoctorScheduleAdmin(admin.ModelAdmin):
    list_display = ['get_doctor_name', 'day_of_week', 'start_time', 'end_time', 'slot_duration', 'is_active']
    list_filter = ['day_of_week', 'is_active']
    search_fields = ['doctor__doctor_id', 'doctor__user__username', 'doctor__user__last_name']

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.last_name}"
    get_doctor_name.short_description = 'Doctor'
