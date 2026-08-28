from django.db import models
from patients.models import PatientProfile
from doctors.models import DoctorProfile

class LabTestOrder(models.Model):
    STATUS_CHOICES = [
        ('ORDERED', 'Ordered'),
        ('COLLECTED', 'Sample Collected'),
        ('PROCESSING', 'Processing'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled')
    ]
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='lab_orders')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='lab_orders')
    test_name = models.CharField(max_length=255)
    instructions = models.TextField(blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='ORDERED')
    ordered_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-ordered_date']

    def __str__(self):
        return f"{self.test_name} order for Patient {self.patient.patient_id}"

class LabTestResult(models.Model):
    order = models.OneToOneField(LabTestOrder, on_delete=models.CASCADE, related_name='result')
    result_details = models.TextField()
    findings_summary = models.TextField()
    is_normal = models.BooleanField(default=True)
    completed_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Results for {self.order.test_name}"
