from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import PatientFeedback
from .serializers import PatientFeedbackSerializer

class PatientFeedbackViewSet(viewsets.ModelViewSet):
    serializer_class = PatientFeedbackSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return PatientFeedback.objects.filter(patient=user.patient_profile)
        elif user.role == 'DOCTOR':
            return PatientFeedback.objects.filter(doctor=user.doctor_profile)
        return PatientFeedback.objects.all()
