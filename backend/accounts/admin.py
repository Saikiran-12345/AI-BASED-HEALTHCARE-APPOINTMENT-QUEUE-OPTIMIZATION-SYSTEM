from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ['username', 'email', 'first_name', 'last_name', 'role', 'phone', 'is_staff']
    fieldsets = UserAdmin.fieldsets + (
        ('Role and Contact Info', {'fields': ('role', 'phone')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Role and Contact Info', {'fields': ('role', 'phone')}),
    )
    list_filter = ['role', 'is_staff', 'is_superuser', 'is_active']
    search_fields = ['username', 'first_name', 'last_name', 'email', 'phone']
    ordering = ['username']

admin.site.register(User, CustomUserAdmin)
