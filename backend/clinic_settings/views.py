from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from accounts.permissions import IsAdminUser
from .models import ClinicSetting
from .serializers import ClinicSettingSerializer

class ClinicSettingViewSet(viewsets.ModelViewSet):
    queryset = ClinicSetting.objects.all()
    serializer_class = ClinicSettingSerializer
    permission_classes = [IsAuthenticated]
