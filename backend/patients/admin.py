from django.contrib import admin
from .models import PatientProfile

@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ['patient_id', 'get_patient_name', 'gender', 'date_of_birth', 'registration_date']
    search_fields = ['patient_id', 'user__username', 'user__first_name', 'user__last_name', 'user__phone']
    list_filter = ['gender', 'registration_date']
    readonly_fields = ['patient_id', 'registration_date']

    def get_patient_name(self, obj):
        return obj.user.get_full_name() or obj.user.username
    get_patient_name.short_description = 'Patient Name'
