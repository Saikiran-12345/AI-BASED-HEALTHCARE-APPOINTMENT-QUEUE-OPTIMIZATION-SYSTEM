from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from .models import Notification
from .serializers import NotificationSerializer

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer

    def get_permissions(self):
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        # Users can only see their own notifications
        return self.queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Disallow creating notifications via API for standard users
        raise permissions.exceptions.PermissionDenied("Creation of notifications via API is restricted.")

    @action(detail=False, methods=['POST'])
    def mark_all_read(self, request):
        """
        Mark all notifications for current user as read.
        """
        with transaction.atomic():
            self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({"message": "All notifications marked as read."}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['POST'])
    def mark_read(self, request, pk=None):
        """
        Mark a specific notification as read.
        """
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response(NotificationSerializer(notification).data, status=status.HTTP_200_OK)
