from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Prescription
from .serializers import PrescriptionSerializer
from audit.utils import log_action

class PrescriptionViewSet(viewsets.ModelViewSet):
    serializer_class = PrescriptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return Prescription.objects.filter(patient=user.patient_profile)
        elif user.role == 'DOCTOR':
            return Prescription.objects.filter(doctor=user.doctor_profile)
        return Prescription.objects.all()

    def perform_create(self, serializer):
        prescription = serializer.save()
        log_action(
            user=self.request.user,
            action='CREATE_PRESCRIPTION',
            module='PRESCRIPTIONS',
            description=f"Created prescription {prescription.id} ({prescription.medication_name}) for patient {prescription.patient.patient_id}",
            request=self.request
        )
