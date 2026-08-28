from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.core.management import call_command
from datetime import datetime
from .models import MLPrediction
from .serializers import MLPredictionSerializer
from accounts.permissions import IsAdminUser, IsMedicalStaff
from appointments.models import Appointment
from queues.models import QueueEntry
from .services import predict_waiting_time, predict_cancellation, predict_queue_load
from audit.utils import log_action

class MLPredictionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = MLPrediction.objects.all()
    serializer_class = MLPredictionSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = super().get_queryset()
        pred_type = self.request.query_params.get('type')
        if pred_type:
            queryset = queryset.filter(prediction_type=pred_type)
        return queryset


class MLWaitingTimePredictView(APIView):
    permission_classes = [IsMedicalStaff]

    def post(self, request):
        queue_entry_id = request.data.get('queue_entry')
        if not queue_entry_id:
            return Response({"error": "Please provide 'queue_entry' ID."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            entry = QueueEntry.objects.get(id=queue_entry_id)
        except QueueEntry.DoesNotExist:
            return Response({"error": "Queue entry not found."}, status=status.HTTP_404_NOT_FOUND)

        minutes = predict_waiting_time(entry)
        
        # Save to database record
        entry.ml_estimated_waiting_time = minutes
        entry.save()

        return Response({
            "queue_entry_id": entry.id,
            "queue_number": entry.queue_number,
            "predicted_waiting_time_minutes": minutes
        }, status=status.HTTP_200_OK)


class MLCancellationPredictView(APIView):
    permission_classes = [IsMedicalStaff]

    def post(self, request):
        appointment_id = request.data.get('appointment')
        if not appointment_id:
            return Response({"error": "Please provide 'appointment' ID."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            appointment = Appointment.objects.get(id=appointment_id)
        except Appointment.DoesNotExist:
            return Response({"error": "Appointment not found."}, status=status.HTTP_404_NOT_FOUND)

        result = predict_cancellation(appointment)
        return Response({
            "appointment_id": appointment.id,
            "appointment_code": appointment.appointment_id,
            "predicted_probability": result["probability"],
            "risk_label": result["risk"],
            "method": result["method"]
        }, status=status.HTTP_200_OK)


class MLQueueLoadPredictView(APIView):
    permission_classes = [IsMedicalStaff]

    def post(self, request):
        date_str = request.data.get('date')
        active_doctors = request.data.get('active_doctors')

        if not date_str or active_doctors is None:
            return Response({"error": "Please provide both 'date' (YYYY-MM-DD) and 'active_doctors' count."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            date_val = datetime.strptime(date_str, '%Y-%m-%d').date()
            active_doctors = int(active_doctors)
        except ValueError:
            return Response({"error": "Invalid input formatting. Date must be YYYY-MM-DD and active_doctors must be an integer."}, status=status.HTTP_400_BAD_REQUEST)

        patient_count = predict_queue_load(date_val, active_doctors)
        return Response({
            "date": date_str,
            "active_doctors": active_doctors,
            "predicted_patient_count": patient_count
        }, status=status.HTTP_200_OK)


class MLTrainModelsView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        try:
            # Run generate_ml_data management command
            call_command('generate_ml_data')
            # Run train_ml_models management command
            call_command('train_ml_models')
            
            # Log action
            log_action(
                user=request.user,
                action='TRAIN_ML_MODELS',
                module='ML',
                description="Triggered manual generation of synthetic datasets and retraining of all ML models.",
                request=request
            )
            return Response({"message": "Synthetic data generated and ML models retrained successfully!"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": f"Model training execution failed: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
