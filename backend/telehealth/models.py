from django.db import models
from appointments.models import Appointment

class TelehealthSession(models.Model):
    STATUS_CHOICES = [
        ('SCHEDULED', 'Scheduled'),
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('EXPIRED', 'Expired')
    ]
    appointment = models.OneToOneField(Appointment, on_delete=models.CASCADE, related_name='telehealth_session')
    meeting_link = models.CharField(max_length=500)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SCHEDULED')
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"Telehealth for {self.appointment.appointment_id} ({self.status})"
