from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import DoctorProfile, DoctorSchedule
from .serializers import DoctorProfileSerializer, DoctorScheduleSerializer
from accounts.permissions import IsStaffUser, IsAdminUser, IsDoctor, IsMedicalStaff
from audit.utils import log_action

class DoctorProfileViewSet(viewsets.ModelViewSet):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorProfileSerializer

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsAdminUser()]
        elif self.action in ['update', 'partial_update']:
            return [IsStaffUser()] # Receptionists/admins can update doctor details
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        # Filter active doctors for Patients
        user = self.request.user
        if user.is_authenticated and user.role == 'PATIENT':
            queryset = queryset.filter(status='ACTIVE')
        
        # Support filtering by department
        dept_code = self.request.query_params.get('department')
        if dept_code:
            queryset = queryset.filter(department__code=dept_code)
            
        return queryset

    def perform_create(self, serializer):
        profile = serializer.save()
        log_action(
            user=self.request.user,
            action='CREATE_DOCTOR',
            module='DOCTORS',
            description=f"Created doctor profile for Dr. {profile.user.username}.",
            request=self.request
        )

    def perform_update(self, serializer):
        profile = serializer.save()
        log_action(
            user=self.request.user,
            action='UPDATE_DOCTOR',
            module='DOCTORS',
            description=f"Updated profile of doctor {profile.doctor_id}.",
            request=self.request
        )

    def perform_destroy(self, instance):
        doctor_id = instance.doctor_id
        name = instance.user.username
        instance.delete()
        log_action(
            user=self.request.user,
            action='DELETE_DOCTOR',
            module='DOCTORS',
            description=f"Deleted doctor {doctor_id} ({name}).",
            request=self.request
        )

    @action(detail=False, methods=['GET'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        """
        Shortcut to fetch current doctor's profile.
        """
        try:
            profile = DoctorProfile.objects.get(user=request.user)
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
        except DoctorProfile.DoesNotExist:
            return Response({"error": "No doctor profile found for this user."}, status=status.HTTP_404_NOT_FOUND)


class DoctorScheduleViewSet(viewsets.ModelViewSet):
    queryset = DoctorSchedule.objects.all()
    serializer_class = DoctorScheduleSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            # Doctors, Receptionists, and Admins can create/edit schedules
            return [IsMedicalStaff()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by doctor_id
        doctor_id = self.request.query_params.get('doctor')
        if doctor_id:
            queryset = queryset.filter(doctor__id=doctor_id)
            
        # Non-staff should only see active schedules
        user = self.request.user
        if user.is_authenticated and user.role not in ['RECEPTIONIST', 'ADMIN']:
            queryset = queryset.filter(is_active=True, doctor__status='ACTIVE')
            
        return queryset

    def perform_create(self, serializer):
        # Enforce that a doctor can only create schedule for themselves, unless they are staff
        user = self.request.user
        if user.role == 'DOCTOR':
            doctor_profile = DoctorProfile.objects.get(user=user)
            serializer.save(doctor=doctor_profile)
        else:
            serializer.save()
        
        sched = serializer.instance
        log_action(
            user=user,
            action='CREATE_SCHEDULE',
            module='DOCTORS',
            description=f"Created schedule ID {sched.id} for doctor {sched.doctor.doctor_id} (Day: {sched.day_of_week}).",
            request=self.request
        )

    def perform_update(self, serializer):
        # Enforce schedule ownership
        user = self.request.user
        instance = self.get_object()
        if user.role == 'DOCTOR':
            doctor_profile = DoctorProfile.objects.get(user=user)
            if instance.doctor != doctor_profile:
                raise permissions.exceptions.PermissionDenied("You cannot modify another doctor's schedule.")
        
        sched = serializer.save()
        log_action(
            user=user,
            action='UPDATE_SCHEDULE',
            module='DOCTORS',
            description=f"Updated schedule ID {sched.id} for doctor {sched.doctor.doctor_id}.",
            request=self.request
        )

    def perform_destroy(self, instance):
        user = self.request.user
        if user.role == 'DOCTOR':
            doctor_profile = DoctorProfile.objects.get(user=user)
            if instance.doctor != doctor_profile:
                raise permissions.exceptions.PermissionDenied("You cannot delete another doctor's schedule.")
        
        sched_id = instance.id
        doc_id = instance.doctor.doctor_id
        day = instance.day_of_week
        instance.delete()
        log_action(
            user=user,
            action='DELETE_SCHEDULE',
            module='DOCTORS',
            description=f"Deleted schedule ID {sched_id} for doctor {doc_id} (Day: {day}).",
            request=self.request
        )
