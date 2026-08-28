from django.db import models
from django.conf import settings

class PatientProfile(models.Model):
    GENDER_CHOICES = (
        ('MALE', 'Male'),
        ('FEMALE', 'Female'),
        ('OTHER', 'Other'),
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='patient_profile'
    )
    patient_id = models.CharField(max_length=20, unique=True, editable=False)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='MALE')
    address = models.TextField(blank=True, null=True)
    emergency_contact_name = models.CharField(max_length=100, blank=True, null=True)
    emergency_contact_phone = models.CharField(max_length=15, blank=True, null=True)
    registration_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Patient Profile'
        verbose_name_plural = 'Patient Profiles'

    def save(self, *args, **kwargs):
        if not self.patient_id:
            # Generate patient_id format like P-10001
            last_profile = PatientProfile.objects.order_by('-id').first()
            if last_profile and last_profile.patient_id.startswith('P-'):
                try:
                    last_num = int(last_profile.patient_id.split('-')[1])
                    self.patient_id = f"P-{last_num + 1}"
                except (ValueError, IndexError):
                    self.patient_id = "P-10001"
            else:
                self.patient_id = "P-10001"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.patient_id} - {self.user.get_full_name() or self.user.username}"
