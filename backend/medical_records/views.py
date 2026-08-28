from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from accounts.permissions import IsPatient, IsDoctor, IsAdminUser
from .models import MedicalRecord
from .serializers import MedicalRecordSerializer
from audit.utils import log_action

class MedicalRecordViewSet(viewsets.ModelViewSet):
    serializer_class = MedicalRecordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return MedicalRecord.objects.filter(patient=user.patient_profile)
        elif user.role == 'DOCTOR':
            return MedicalRecord.objects.filter(doctor=user.doctor_profile)
        return MedicalRecord.objects.all()

    def perform_create(self, serializer):
        record = serializer.save()
        log_action(
            user=self.request.user,
            action='CREATE_MEDICAL_RECORD',
            module='MEDICAL_RECORDS',
            description=f"Created medical record {record.id} for patient {record.patient.patient_id}",
            request=self.request
        )
