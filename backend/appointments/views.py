from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db import transaction
from datetime import datetime
from .models import Appointment
from .serializers import (
    AppointmentSerializer, 
    AppointmentCreateSerializer, 
    AppointmentRescheduleSerializer, 
    AppointmentCancelSerializer
)
from doctors.models import DoctorProfile
from doctors.utils import get_available_slots
from patients.models import PatientProfile
from audit.utils import log_action
from notifications.utils import send_notification

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer

    def get_permissions(self):
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user

        # Filters by role
        if user.role == 'PATIENT':
            queryset = queryset.filter(patient__user=user)
        elif user.role == 'DOCTOR':
            queryset = queryset.filter(doctor__user=user)
        # Receptionists and Admins see all appointments

        # Filters by query parameters
        date_param = self.request.query_params.get('date')
        if date_param:
            queryset = queryset.filter(date=date_param)

        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)

        doctor_param = self.request.query_params.get('doctor')
        if doctor_param:
            queryset = queryset.filter(doctor__id=doctor_param)

        dept_param = self.request.query_params.get('department')
        if dept_param:
            queryset = queryset.filter(department__code=dept_param)

        return queryset

    def get_serializer_class(self):
        if self.action == 'create':
            return AppointmentCreateSerializer
        return AppointmentSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        response_serializer = AppointmentSerializer(serializer.instance)
        headers = self.get_success_headers(response_serializer.data)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)


    def perform_create(self, serializer):
        with transaction.atomic():
            appointment = serializer.save()
            
            # Audit log
            log_action(
                user=self.request.user,
                action='BOOK_APPOINTMENT',
                module='APPOINTMENTS',
                description=f"Booked appointment {appointment.appointment_id} on {appointment.date} at {appointment.time_slot}.",
                request=self.request
            )

            # Notifications
            # Notify patient
            send_notification(
                user=appointment.patient.user,
                title="Appointment Booked",
                message=f"Your appointment ({appointment.appointment_id}) with Dr. {appointment.doctor.user.last_name} is scheduled for {appointment.date} at {appointment.time_slot}."
            )
            # Notify doctor
            send_notification(
                user=appointment.doctor.user,
                title="New Appointment Scheduled",
                message=f"Patient {appointment.patient.user.get_full_name()} has booked an appointment ({appointment.appointment_id}) for {appointment.date} at {appointment.time_slot}."
            )

    @action(detail=True, methods=['POST'], permission_classes=[permissions.IsAuthenticated])
    def cancel(self, request, pk=None):
        """
        Cancel an appointment with a reason.
        """
        appointment = self.get_object()

        # Permissions check
        user = request.user
        if user.role == 'PATIENT' and appointment.patient.user != user:
            return Response({"error": "You cannot cancel another patient's appointment."}, status=status.HTTP_403_FORBIDDEN)

        if appointment.status in ['COMPLETED', 'CANCELLED', 'NO_SHOW']:
            return Response({"error": f"Cannot cancel an appointment that is already {appointment.status}."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = AppointmentCancelSerializer(data=request.data)
        if serializer.is_valid():
            reason = serializer.validated_data['cancellation_reason']
            
            with transaction.atomic():
                old_status = appointment.status
                appointment.status = 'CANCELLED'
                appointment.cancellation_reason = reason
                appointment.save()

                # If queue entry exists, cancel queue entry
                if hasattr(appointment, 'queue_entry'):
                    queue_entry = appointment.queue_entry
                    if queue_entry.status not in ['COMPLETED', 'CANCELLED']:
                        queue_entry.status = 'CANCELLED'
                        queue_entry.save()

                # Audit log
                log_action(
                    user=user,
                    action='CANCEL_APPOINTMENT',
                    module='APPOINTMENTS',
                    description=f"Cancelled appointment {appointment.appointment_id}. Reason: {reason}.",
                    request=request
                )

                # Notifications
                # Notify patient
                send_notification(
                    user=appointment.patient.user,
                    title="Appointment Cancelled",
                    message=f"Your appointment ({appointment.appointment_id}) with Dr. {appointment.doctor.user.last_name} has been cancelled. Reason: {reason}."
                )
                # Notify doctor
                send_notification(
                    user=appointment.doctor.user,
                    title="Appointment Cancelled",
                    message=f"Appointment ({appointment.appointment_id}) for patient {appointment.patient.user.get_full_name()} has been cancelled. Reason: {reason}."
                )

            return Response(AppointmentSerializer(appointment).data, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['POST'], permission_classes=[permissions.IsAuthenticated])
    def reschedule(self, request, pk=None):
        """
        Reschedule an appointment to a new date and time slot.
        """
        appointment = self.get_object()
        user = request.user

        # Permissions check
        if user.role == 'PATIENT' and appointment.patient.user != user:
            return Response({"error": "You cannot reschedule another patient's appointment."}, status=status.HTTP_403_FORBIDDEN)

        if appointment.status in ['COMPLETED', 'CANCELLED', 'NO_SHOW', 'IN_PROGRESS']:
            return Response({"error": f"Cannot reschedule an appointment in status {appointment.status}."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = AppointmentRescheduleSerializer(data=request.data)
        if serializer.is_valid():
            new_date = serializer.validated_data['date']
            new_time = serializer.validated_data['time_slot']

            # Validate slot availability (exclude current appointment slot if it's the same)
            if new_date == appointment.date and new_time == appointment.time_slot:
                return Response({"error": "New schedule is identical to the current one."}, status=status.HTTP_400_BAD_REQUEST)

            # Perform validation
            try:
                serializer.validate_slot(appointment.doctor, new_date, new_time)
            except serializers.ValidationError as err:
                return Response(err.detail, status=status.HTTP_400_BAD_REQUEST)

            with transaction.atomic():
                old_date = appointment.date
                old_time = appointment.time_slot

                appointment.date = new_date
                appointment.time_slot = new_time
                appointment.status = 'RESCHEDULED'
                appointment.save()

                # Audit log
                log_action(
                    user=user,
                    action='RESCHEDULE_APPOINTMENT',
                    module='APPOINTMENTS',
                    description=f"Rescheduled appointment {appointment.appointment_id} from {old_date} {old_time} to {new_date} {new_time}.",
                    request=request
                )

                # Notifications
                # Patient notification
                send_notification(
                    user=appointment.patient.user,
                    title="Appointment Rescheduled",
                    message=f"Your appointment ({appointment.appointment_id}) has been rescheduled to {new_date} at {new_time}."
                )
                # Doctor notification
                send_notification(
                    user=appointment.doctor.user,
                    title="Appointment Rescheduled",
                    message=f"Appointment ({appointment.appointment_id}) has been rescheduled to {new_date} at {new_time}."
                )

            return Response(AppointmentSerializer(appointment).data, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['GET'], permission_classes=[permissions.IsAuthenticated])
    def slots(self, request):
        """
        Public/auth helper endpoint to list available slots for a given doctor and date.
        Query params: doctor (profile primary key ID), date (YYYY-MM-DD)
        """
        doctor_id = request.query_params.get('doctor')
        date_str = request.query_params.get('date')

        if not doctor_id or not date_str:
            return Response({"error": "Please provide both 'doctor' and 'date' query parameters."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            doctor = DoctorProfile.objects.get(id=doctor_id)
            date_val = datetime.strptime(date_str, '%Y-%m-%d').date()
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor not found."}, status=status.HTTP_404_NOT_FOUND)
        except ValueError:
            return Response({"error": "Invalid date format. Use YYYY-MM-DD."}, status=status.HTTP_400_BAD_REQUEST)

        slots = get_available_slots(doctor, date_val)
        return Response(slots, status=status.HTTP_200_OK)
