from django.db import models
from appointments.models import Appointment
from patients.models import PatientProfile
from doctors.models import DoctorProfile
from departments.models import Department

class QueueEntry(models.Model):
    STATUS_CHOICES = (
        ('WAITING', 'Waiting'),
        ('CALLED', 'Called'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('SKIPPED', 'Skipped'),
        ('CANCELLED', 'Cancelled'),
    )

    queue_id = models.CharField(max_length=20, unique=True, editable=False)
    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.CASCADE,
        related_name='queue_entry'
    )
    patient = models.ForeignKey(
        PatientProfile,
        on_delete=models.CASCADE,
        related_name='queue_entries'
    )
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='queue_entries'
    )
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name='queue_entries'
    )
    queue_number = models.CharField(max_length=10)  # e.g., Q-001 or Q-CARD-01
    arrival_time = models.DateTimeField(auto_now_add=True)
    start_time = models.DateTimeField(null=True, blank=True)
    end_time = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='WAITING')
    estimated_waiting_time = models.IntegerField(default=0, help_text="Estimated waiting time in minutes (Rule-based)")
    ml_estimated_waiting_time = models.IntegerField(null=True, blank=True, help_text="Estimated waiting time in minutes (ML-based)")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Queue Entry'
        verbose_name_plural = 'Queue Entries'
        ordering = ['arrival_time']

    def save(self, *args, **kwargs):
        if not self.queue_id:
            # Generate queue_id like Q-10001
            last_entry = QueueEntry.objects.order_by('-id').first()
            if last_entry and last_entry.queue_id.startswith('Q-'):
                try:
                    last_num = int(last_entry.queue_id.split('-')[1])
                    self.queue_id = f"Q-{last_num + 1}"
                except (ValueError, IndexError):
                    self.queue_id = "Q-10001"
            else:
                self.queue_id = "Q-10001"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.queue_number} - {self.patient.patient_id} ({self.status})"
