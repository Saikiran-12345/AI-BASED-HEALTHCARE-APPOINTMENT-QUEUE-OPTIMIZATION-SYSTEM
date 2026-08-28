from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db import transaction
from .models import QueueEntry
from .serializers import QueueEntrySerializer
from appointments.models import Appointment
from doctors.models import DoctorSchedule
from accounts.permissions import IsStaffUser, IsMedicalStaff
from audit.utils import log_action
from notifications.utils import send_notification

# Check if ml is available for prediction
try:
    from ml.services import predict_waiting_time
except ImportError:
    def predict_waiting_time(queue_entry):
        return None

class QueueEntryViewSet(viewsets.ModelViewSet):
    queryset = QueueEntry.objects.all()
    serializer_class = QueueEntrySerializer

    def get_permissions(self):
        if self.action in ['check_in', 'call_next', 'start_consultation', 'complete_consultation', 'skip', 'cancel_queue']:
            return [IsMedicalStaff()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        
        # Patients only see their own queue entries
        if user.is_authenticated and user.role == 'PATIENT':
            queryset = queryset.filter(patient__user=user)
        # Doctors see entries for themselves
        elif user.is_authenticated and user.role == 'DOCTOR':
            queryset = queryset.filter(doctor__user=user)

        # Filters
        doctor_id = self.request.query_params.get('doctor')
        if doctor_id:
            queryset = queryset.filter(doctor__id=doctor_id)
            
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
            
        # Filter by today's queue entries
        today = timezone.localdate()
        is_today = self.request.query_params.get('today', 'true').lower() == 'true'
        if is_today:
            queryset = queryset.filter(arrival_time__date=today)
            
        return queryset

    @action(detail=False, methods=['POST'], permission_classes=[IsStaffUser])
    def check_in(self, request):
        """
        Mark a patient arrived and insert them into the queue.
        Input: appointment (ID of the appointment)
        """
        appointment_id = request.data.get('appointment')
        if not appointment_id:
            return Response({"error": "Please provide 'appointment' ID."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            appointment = Appointment.objects.get(id=appointment_id)
        except Appointment.DoesNotExist:
            return Response({"error": "Appointment not found."}, status=status.HTTP_404_NOT_FOUND)

        if appointment.status in ['COMPLETED', 'CANCELLED', 'NO_SHOW']:
            return Response({"error": f"Cannot check in appointment that is already {appointment.status}."}, status=status.HTTP_400_BAD_REQUEST)

        # Check if already in queue
        if hasattr(appointment, 'queue_entry'):
            return Response({"error": "Patient is already checked in and in the queue."}, status=status.HTTP_400_BAD_REQUEST)

        today = timezone.localdate()
        if appointment.date != today:
            return Response({"error": f"Cannot check in for an appointment scheduled for {appointment.date}. Today is {today}."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            # Update appointment status to ARRIVED
            appointment.status = 'ARRIVED'
            appointment.save()

            # Generate queue number for this doctor today
            today_count = QueueEntry.objects.filter(
                doctor=appointment.doctor,
                arrival_time__date=today
            ).count()
            queue_num = f"Q-{today_count + 1:03d}"

            # Calculate rule-based waiting time
            # Get slot duration from doctor's schedule or default to 15 mins
            weekday = today.weekday()
            try:
                schedule = DoctorSchedule.objects.get(doctor=appointment.doctor, day_of_week=weekday, is_active=True)
                slot_duration = schedule.slot_duration
            except DoctorSchedule.DoesNotExist:
                slot_duration = 15

            # Active patients currently waiting
            waiting_ahead = QueueEntry.objects.filter(
                doctor=appointment.doctor,
                arrival_time__date=today,
                status__in=['WAITING', 'CALLED']
            ).count()

            rule_est_time = waiting_ahead * slot_duration

            # Create Queue Entry
            entry = QueueEntry.objects.create(
                appointment=appointment,
                patient=appointment.patient,
                doctor=appointment.doctor,
                department=appointment.department,
                queue_number=queue_num,
                status='WAITING',
                estimated_waiting_time=rule_est_time
            )

            # Attempt ML prediction
            ml_pred = predict_waiting_time(entry)
            if ml_pred is not None:
                entry.ml_estimated_waiting_time = ml_pred
                entry.save()

            # Audit log
            log_action(
                user=request.user,
                action='CHECK_IN_PATIENT',
                module='QUEUES',
                description=f"Checked in patient {appointment.patient.patient_id} for appointment {appointment.appointment_id}. Queue number: {queue_num}.",
                request=request
            )

            # Notifications
            send_notification(
                user=appointment.patient.user,
                title="Checked In",
                message=f"You are checked in! Your queue number is {queue_num}. Est. waiting time: {entry.estimated_waiting_time} minutes."
            )

        serializer = QueueEntrySerializer(entry)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['POST'])
    def call_next(self, request, pk=None):
        """
        Call patient to consultation room.
        """
        entry = self.get_object()
        if entry.status not in ['WAITING', 'SKIPPED']:
            return Response({"error": f"Cannot call patient when queue status is {entry.status}."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            # Update entry status
            entry.status = 'CALLED'
            entry.save()

            # Update appointment status
            appointment = entry.appointment
            appointment.status = 'IN_QUEUE'
            appointment.save()

            # Log action
            log_action(
                user=request.user,
                action='CALL_PATIENT',
                module='QUEUES',
                description=f"Called patient {entry.patient.patient_id} to room (Queue: {entry.queue_number}).",
                request=request
            )

            # Notify patient
            send_notification(
                user=entry.patient.user,
                title="You are Called!",
                message=f"Queue Number {entry.queue_number}: Please proceed to Dr. {entry.doctor.user.last_name}'s consultation room."
            )

        return Response(QueueEntrySerializer(entry).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['POST'])
    def start_consultation(self, request, pk=None):
        """
        Start the consultation session.
        """
        entry = self.get_object()
        if entry.status != 'CALLED':
            return Response({"error": "Cannot start consultation before calling patient."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            entry.status = 'IN_PROGRESS'
            entry.start_time = timezone.now()
            entry.save()

            appointment = entry.appointment
            appointment.status = 'IN_PROGRESS'
            appointment.save()

            log_action(
                user=request.user,
                action='START_CONSULTATION',
                module='QUEUES',
                description=f"Started consultation for patient {entry.patient.patient_id} (Queue: {entry.queue_number}).",
                request=request
            )

        return Response(QueueEntrySerializer(entry).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['POST'])
    def complete_consultation(self, request, pk=None):
        """
        Complete consultation.
        """
        entry = self.get_object()
        if entry.status != 'IN_PROGRESS':
            return Response({"error": "Cannot complete consultation that is not in progress."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            entry.status = 'COMPLETED'
            entry.end_time = timezone.now()
            entry.save()

            appointment = entry.appointment
            appointment.status = 'COMPLETED'
            appointment.save()

            log_action(
                user=request.user,
                action='COMPLETE_CONSULTATION',
                module='QUEUES',
                description=f"Completed consultation for patient {entry.patient.patient_id} (Queue: {entry.queue_number}).",
                request=request
            )

            send_notification(
                user=entry.patient.user,
                title="Consultation Completed",
                message=f"Your consultation with Dr. {entry.doctor.user.last_name} has been completed. Thank you!"
            )

        return Response(QueueEntrySerializer(entry).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['POST'])
    def skip(self, request, pk=None):
        """
        Skip patient (no show).
        """
        entry = self.get_object()
        if entry.status not in ['WAITING', 'CALLED']:
            return Response({"error": f"Cannot skip patient when status is {entry.status}."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            entry.status = 'SKIPPED'
            entry.save()

            appointment = entry.appointment
            appointment.status = 'NO_SHOW'
            appointment.save()

            log_action(
                user=request.user,
                action='SKIP_PATIENT',
                module='QUEUES',
                description=f"Skipped patient {entry.patient.patient_id} (Queue: {entry.queue_number}) - No Show.",
                request=request
            )

            send_notification(
                user=entry.patient.user,
                title="Marked as No-Show",
                message=f"You were called for your appointment ({appointment.appointment_id}) but were not present. Status updated to skipped/no-show."
            )

        return Response(QueueEntrySerializer(entry).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['POST'])
    def cancel_queue(self, request, pk=None):
        """
        Cancel queue entry.
        """
        entry = self.get_object()
        if entry.status in ['COMPLETED', 'CANCELLED']:
            return Response({"error": f"Cannot cancel queue entry in status {entry.status}."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            entry.status = 'CANCELLED'
            entry.save()

            appointment = entry.appointment
            appointment.status = 'CANCELLED'
            appointment.cancellation_reason = "Cancelled from queue management."
            appointment.save()

            log_action(
                user=request.user,
                action='CANCEL_QUEUE_ENTRY',
                module='QUEUES',
                description=f"Cancelled queue entry {entry.queue_id} (Queue: {entry.queue_number}).",
                request=request
            )

            send_notification(
                user=entry.patient.user,
                title="Queue Entry Cancelled",
                message=f"Your queue entry ({entry.queue_number}) has been cancelled."
            )

        return Response(QueueEntrySerializer(entry).data, status=status.HTTP_200_OK)
