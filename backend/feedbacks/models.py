from django.db import models
from patients.models import PatientProfile
from doctors.models import DoctorProfile

class PatientFeedback(models.Model):
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='feedbacks')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='feedbacks')
    rating = models.IntegerField()
    comments = models.TextField()
    anonymous = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        name = "Anonymous" if self.anonymous else self.patient.patient_id
        return f"Rating {self.rating} by {name} for Dr. {self.doctor.user.last_name}"
