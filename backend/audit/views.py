from rest_framework import viewsets, mixins
from .models import AuditLog
from .serializers import AuditLogSerializer
from accounts.permissions import IsAdminUser

class AuditLogViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Support search and filter query parameters
        module = self.request.query_params.get('module')
        if module:
            queryset = queryset.filter(module__iexact=module)
            
        action_param = self.request.query_params.get('action')
        if action_param:
            queryset = queryset.filter(action__iexact=action_param)
            
        username = self.request.query_params.get('username')
        if username:
            queryset = queryset.filter(user__username__icontains=username)
            
        return queryset
