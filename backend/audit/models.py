from django.db import models
from django.conf import settings

class AuditLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs'
    )
    action = models.CharField(max_length=100, help_text="e.g. LOGIN, BOOK_APPOINTMENT, UPDATE_SCHEDULE")
    module = models.CharField(max_length=50, help_text="e.g. AUTH, APPOINTMENTS, DOCTORS, QUEUES")
    timestamp = models.DateTimeField(auto_now_add=True)
    description = models.TextField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        verbose_name = 'Audit Log'
        verbose_name_plural = 'Audit Logs'
        ordering = ['-timestamp']

    def __str__(self):
        username = self.user.username if self.user else "System/Anonymous"
        return f"{username} - {self.action} on {self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"
