from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PatientProfile
from .serializers import PatientDetailsSerializer
from accounts.permissions import IsStaffUser, IsMedicalStaff
from audit.utils import log_action

class PatientProfileViewSet(viewsets.ModelViewSet):
    queryset = PatientProfile.objects.all()
    serializer_class = PatientDetailsSerializer

    def get_permissions(self):
        if self.action in ['list', 'destroy']:
            # Listing and deleting patients is restricted to receptionist/admin
            return [IsStaffUser()]
        elif self.action in ['create']:
            # Receptionist/admin can create patient profiles manually
            return [IsStaffUser()]
        elif self.action in ['update', 'partial_update']:
            # Patients can update their own, Staff can update any
            return [permissions.IsAuthenticated()]
        # Retrieve/actions
        return [IsMedicalStaff()]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        # Patient can only see their own profile
        if user.is_authenticated and user.role == 'PATIENT':
            return queryset.filter(user=user)
        return queryset

    def perform_create(self, serializer):
        profile = serializer.save()
        log_action(
            user=self.request.user,
            action='STAFF_CREATE_PATIENT',
            module='PATIENTS',
            description=f"Staff created patient profile for {profile.user.username}.",
            request=self.request
        )

    def perform_update(self, serializer):
        profile = serializer.save()
        log_action(
            user=self.request.user,
            action='UPDATE_PATIENT',
            module='PATIENTS',
            description=f"Updated profile of patient {profile.patient_id}.",
            request=self.request
        )

    def perform_destroy(self, instance):
        patient_id = instance.patient_id
        username = instance.user.username
        instance.delete()
        log_action(
            user=self.request.user,
            action='DELETE_PATIENT',
            module='PATIENTS',
            description=f"Deleted patient {patient_id} ({username}).",
            request=self.request
        )

    @action(detail=False, methods=['GET'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        """
        Shortcut to fetch current patient's profile.
        """
        try:
            profile = PatientProfile.objects.get(user=request.user)
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
        except PatientProfile.DoesNotExist:
            return Response({"error": "No patient profile found for this user."}, status=status.HTTP_404_NOT_FOUND)
