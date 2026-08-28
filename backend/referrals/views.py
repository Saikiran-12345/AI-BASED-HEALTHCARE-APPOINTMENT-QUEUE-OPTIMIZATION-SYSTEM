from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import DoctorReferral
from .serializers import DoctorReferralSerializer

class DoctorReferralViewSet(viewsets.ModelViewSet):
    serializer_class = DoctorReferralSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return DoctorReferral.objects.filter(patient=user.patient_profile)
        elif user.role == 'DOCTOR':
            return DoctorReferral.objects.filter(models.Q(from_doctor=user.doctor_profile) | models.Q(to_doctor=user.doctor_profile))
        return DoctorReferral.objects.all()
