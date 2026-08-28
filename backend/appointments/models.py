from django.db import models
from patients.models import PatientProfile
from doctors.models import DoctorProfile
from departments.models import Department

class Appointment(models.Model):
    TYPE_CHOICES = (
        ('NEW', 'New Consultation'),
        ('FOLLOW_UP', 'Follow Up'),
        ('GENERAL', 'General Checkup'),
    )

    STATUS_CHOICES = (
        ('SCHEDULED', 'Scheduled'),
        ('CONFIRMED', 'Confirmed'),
        ('ARRIVED', 'Arrived'),
        ('IN_QUEUE', 'In Queue'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
        ('NO_SHOW', 'No Show'),
        ('RESCHEDULED', 'Rescheduled'),
    )

    appointment_id = models.CharField(max_length=20, unique=True, editable=False)
    patient = models.ForeignKey(
        PatientProfile,
        on_delete=models.CASCADE,
        related_name='appointments'
    )
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='appointments'
    )
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name='appointments'
    )
    date = models.DateField()
    time_slot = models.TimeField()
    appointment_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='NEW')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SCHEDULED')
    reason = models.TextField(blank=True, null=True)
    cancellation_reason = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Appointment'
        verbose_name_plural = 'Appointments'
        ordering = ['date', 'time_slot']
        # Prevent scheduling double bookings for the same doctor at the same date and time
        unique_together = ('doctor', 'date', 'time_slot')

    def save(self, *args, **kwargs):
        if not self.appointment_id:
            # Generate appointment_id like A-10001
            last_appointment = Appointment.objects.order_by('-id').first()
            if last_appointment and last_appointment.appointment_id.startswith('A-'):
                try:
                    last_num = int(last_appointment.appointment_id.split('-')[1])
                    self.appointment_id = f"A-{last_num + 1}"
                except (ValueError, IndexError):
                    self.appointment_id = "A-10001"
            else:
                self.appointment_id = "A-10001"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.appointment_id} - {self.patient} with Dr. {self.doctor.user.last_name} on {self.date} at {self.time_slot}"
