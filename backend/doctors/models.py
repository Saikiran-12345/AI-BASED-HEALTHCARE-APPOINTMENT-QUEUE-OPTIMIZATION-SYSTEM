from django.db import models
from django.conf import settings
from departments.models import Department

class DoctorProfile(models.Model):
    STATUS_CHOICES = (
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
        ('ON_LEAVE', 'On Leave'),
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='doctor_profile'
    )
    doctor_id = models.CharField(max_length=20, unique=True, editable=False)
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name='doctors'
    )
    specialization = models.CharField(max_length=100)
    experience_years = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Doctor Profile'
        verbose_name_plural = 'Doctor Profiles'

    def save(self, *args, **kwargs):
        if not self.doctor_id:
            # Generate doctor_id format like D-10001
            last_profile = DoctorProfile.objects.order_by('-id').first()
            if last_profile and last_profile.doctor_id.startswith('D-'):
                try:
                    last_num = int(last_profile.doctor_id.split('-')[1])
                    self.doctor_id = f"D-{last_num + 1}"
                except (ValueError, IndexError):
                    self.doctor_id = "D-10001"
            else:
                self.doctor_id = "D-10001"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.doctor_id} - Dr. {self.user.get_full_name() or self.user.username} ({self.department.name})"


class DoctorSchedule(models.Model):
    DAY_CHOICES = (
        (0, 'Monday'),
        (1, 'Tuesday'),
        (2, 'Wednesday'),
        (3, 'Thursday'),
        (4, 'Friday'),
        (5, 'Saturday'),
        (6, 'Sunday'),
    )

    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='schedules'
    )
    day_of_week = models.IntegerField(choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    slot_duration = models.PositiveIntegerField(
        default=15,
        help_text="Average consultation slot duration in minutes"
    )
    break_start = models.TimeField(null=True, blank=True)
    break_end = models.TimeField(null=True, blank=True)
    max_appointments = models.PositiveIntegerField(default=20)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Doctor Schedule'
        verbose_name_plural = 'Doctor Schedules'
        unique_together = ('doctor', 'day_of_week')

    def __str__(self):
        return f"{self.doctor.doctor_id} - {self.get_day_of_week_display()} ({self.start_time} - {self.end_time})"
