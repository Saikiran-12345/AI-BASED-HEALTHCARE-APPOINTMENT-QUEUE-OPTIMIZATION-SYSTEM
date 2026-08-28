from rest_framework import viewsets, permissions
from .models import Department
from .serializers import DepartmentSerializer
from accounts.permissions import IsAdminUser
from audit.utils import log_action

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    lookup_field = 'code'

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        # Non-admin users should only see active departments
        if not self.request.user.is_superuser and self.request.user.role != 'ADMIN':
            queryset = queryset.filter(is_active=True)
        return queryset

    def perform_create(self, serializer):
        dept = serializer.save()
        log_action(
            user=self.request.user,
            action='CREATE_DEPARTMENT',
            module='DEPARTMENTS',
            description=f"Created department {dept.name} ({dept.code}).",
            request=self.request
        )

    def perform_update(self, serializer):
        dept = serializer.save()
        log_action(
            user=self.request.user,
            action='UPDATE_DEPARTMENT',
            module='DEPARTMENTS',
            description=f"Updated department {dept.name} ({dept.code}).",
            request=self.request
        )

    def perform_destroy(self, instance):
        name = instance.name
        code = instance.code
        instance.delete()
        log_action(
            user=self.request.user,
            action='DELETE_DEPARTMENT',
            module='DEPARTMENTS',
            description=f"Deleted department {name} ({code}).",
            request=self.request
        )
