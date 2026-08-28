from django.db import models
from patients.models import PatientProfile
from doctors.models import DoctorProfile
from departments.models import Department

class DoctorReferral(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('ACCEPTED', 'Accepted'),
        ('REJECTED', 'Rejected'),
        ('COMPLETED', 'Completed')
    ]
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='referrals')
    from_doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='sent_referrals')
    to_doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='received_referrals')
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='referrals')
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Referral of {self.patient.patient_id} to Dr. {self.to_doctor.user.last_name}"
