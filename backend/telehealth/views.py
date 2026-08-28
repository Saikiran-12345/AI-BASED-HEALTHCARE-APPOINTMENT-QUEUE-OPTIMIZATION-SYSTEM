from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import TelehealthSession
from .serializers import TelehealthSessionSerializer

class TelehealthSessionViewSet(viewsets.ModelViewSet):
    serializer_class = TelehealthSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return TelehealthSession.objects.filter(appointment__patient=user.patient_profile)
        elif user.role == 'DOCTOR':
            return TelehealthSession.objects.filter(appointment__doctor=user.doctor_profile)
        return TelehealthSession.objects.all()
