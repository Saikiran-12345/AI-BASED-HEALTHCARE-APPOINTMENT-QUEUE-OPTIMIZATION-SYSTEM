from rest_framework import status, views, permissions
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth import get_user_model
from .serializers import RegistrationSerializer, UserSerializer, ChangePasswordSerializer
from audit.utils import log_action

User = get_user_model()

class RegisterView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            
            # Audit log
            log_action(
                user=user,
                action='REGISTER',
                module='AUTH',
                description=f"User {user.username} registered with role {user.role}.",
                request=request
            )
            
            user_data = UserSerializer(user).data
            return Response({
                "token": token.key,
                "user": user_data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response({"error": "Please provide both username and password."}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(username=username, password=password)

        if user is not None:
            if not user.is_active:
                return Response({"error": "This account is inactive."}, status=status.HTTP_400_BAD_REQUEST)
            
            login(request, user)
            token, _ = Token.objects.get_or_create(user=user)
            
            # Audit log
            log_action(
                user=user,
                action='LOGIN',
                module='AUTH',
                description=f"User {user.username} logged in successfully.",
                request=request
            )

            user_data = UserSerializer(user).data
            return Response({
                "token": token.key,
                "user": user_data
            }, status=status.HTTP_200_OK)
        
        # Log failed login attempt
        dummy_user = User(username=username or "unknown")
        log_action(
            user=dummy_user,
            action='LOGIN_FAILED',
            module='AUTH',
            description=f"Failed login attempt for username: {username}.",
            request=request
        )
        return Response({"non_field_errors": ["Invalid username or password."]}, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            # Delete token
            request.user.auth_token.delete()
        except (AttributeError, User.auth_token.RelatedObjectDoesNotExist):
            pass
        
        # Audit log before logout
        log_action(
            user=request.user,
            action='LOGOUT',
            module='AUTH',
            description=f"User {request.user.username} logged out.",
            request=request
        )

        logout(request)
        return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)


class UserProfileView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        return self._update_profile(request, partial=False)

    def patch(self, request):
        return self._update_profile(request, partial=True)

    def _update_profile(self, request, partial):
        user = request.user
        serializer = UserSerializer(user, data=request.data, partial=partial)
        
        # Allow updating first_name, last_name, email, and phone
        if serializer.is_valid():
            # Update fields manually to avoid role mutation
            user.first_name = request.data.get('first_name', user.first_name)
            user.last_name = request.data.get('last_name', user.last_name)
            user.email = request.data.get('email', user.email)
            user.phone = request.data.get('phone', user.phone)
            user.save()

            # Handle patient profile update if exists
            if user.role == User.PATIENT and hasattr(user, 'patient_profile'):
                patient_profile = user.patient_profile
                profile_data = request.data.get('patient_profile', {})
                if profile_data:
                    for field in ['date_of_birth', 'gender', 'address', 'emergency_contact_name', 'emergency_contact_phone']:
                        if field in profile_data:
                            setattr(patient_profile, field, profile_data[field])
                    patient_profile.save()

            # Handle doctor profile update if exists
            elif user.role == User.DOCTOR and hasattr(user, 'doctor_profile'):
                doctor_profile = user.doctor_profile
                profile_data = request.data.get('doctor_profile', {})
                if profile_data:
                    for field in ['specialization', 'experience_years', 'status']:
                        if field in profile_data:
                            setattr(doctor_profile, field, profile_data[field])
                    doctor_profile.save()

            log_action(
                user=user,
                action='UPDATE_PROFILE',
                module='AUTH',
                description=f"User {user.username} updated profile info.",
                request=request
            )
            
            # Refresh serializer
            serializer = UserSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({"old_password": ["Incorrect password."]}, status=status.HTTP_400_BAD_REQUEST)
            
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            
            # If user changes password, token is usually kept, but we can update it or keep it.
            # Let's write the audit log.
            log_action(
                user=user,
                action='CHANGE_PASSWORD',
                module='AUTH',
                description=f"User {user.username} changed password successfully.",
                request=request
            )
            return Response({"message": "Password updated successfully."}, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
