from rest_framework import permissions

class IsPatient(permissions.BasePermission):
    """
    Allows access only to Patients.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'PATIENT'
        )


class IsDoctor(permissions.BasePermission):
    """
    Allows access only to Doctors.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'DOCTOR'
        )


class IsReceptionist(permissions.BasePermission):
    """
    Allows access only to Receptionists.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'RECEPTIONIST'
        )


class IsAdminUser(permissions.BasePermission):
    """
    Allows access only to Admins.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'ADMIN' or request.user.is_superuser)
        )


class IsStaffUser(permissions.BasePermission):
    """
    Allows access to Receptionists or Admins.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['RECEPTIONIST', 'ADMIN']
        )


class IsMedicalStaff(permissions.BasePermission):
    """
    Allows access to Doctors, Receptionists, or Admins.
    """
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['DOCTOR', 'RECEPTIONIST', 'ADMIN']
        )
