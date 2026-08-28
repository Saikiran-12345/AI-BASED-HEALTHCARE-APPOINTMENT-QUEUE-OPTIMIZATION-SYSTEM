from django.contrib import admin
from .models import AuditLog

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['timestamp', 'get_username', 'action', 'module', 'ip_address']
    list_filter = ['module', 'action', 'timestamp']
    search_fields = ['user__username', 'action', 'description', 'ip_address']
    readonly_fields = ['user', 'action', 'module', 'timestamp', 'description', 'ip_address']

    def get_username(self, obj):
        return obj.user.username if obj.user else "System/Anonymous"
    get_username.short_description = 'User'

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
