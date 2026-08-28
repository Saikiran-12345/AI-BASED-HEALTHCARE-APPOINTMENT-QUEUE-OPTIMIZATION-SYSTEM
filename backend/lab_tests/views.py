from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import LabTestOrder, LabTestResult
from .serializers import LabTestOrderSerializer, LabTestResultSerializer

class LabTestOrderViewSet(viewsets.ModelViewSet):
    serializer_class = LabTestOrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return LabTestOrder.objects.filter(patient=user.patient_profile)
        elif user.role == 'DOCTOR':
            return LabTestOrder.objects.filter(doctor=user.doctor_profile)
        return LabTestOrder.objects.all()
