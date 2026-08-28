from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from django.db.models import Count, Q
from django.utils import timezone
from datetime import datetime
from appointments.models import Appointment
from queues.models import QueueEntry
from doctors.models import DoctorProfile
from departments.models import Department
from accounts.permissions import IsStaffUser

class ReportExportView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        report_type = request.query_params.get('type')  # appointment, queue, workload, cancellation
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        doctor_id = request.query_params.get('doctor')
        dept_code = request.query_params.get('department')
        appt_status = request.query_params.get('status')
        appt_type = request.query_params.get('appointment_type')

        # Base filters
        filters = Q()
        queue_filters = Q()

        if start_date_str:
            try:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
                filters &= Q(date__gte=start_date)
                queue_filters &= Q(arrival_time__date__gte=start_date)
            except ValueError:
                return Response({"error": "Invalid start_date format. Use YYYY-MM-DD."}, status=status.HTTP_400_BAD_REQUEST)
        
        if end_date_str:
            try:
                end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
                filters &= Q(date__lte=end_date)
                queue_filters &= Q(arrival_time__date__lte=end_date)
            except ValueError:
                return Response({"error": "Invalid end_date format. Use YYYY-MM-DD."}, status=status.HTTP_400_BAD_REQUEST)

        if doctor_id:
            filters &= Q(doctor_id=doctor_id)
            queue_filters &= Q(doctor_id=doctor_id)

        if dept_code:
            filters &= Q(department__code=dept_code)
            queue_filters &= Q(department__code=dept_code)

        if report_type == 'appointment':
            if appt_status:
                filters &= Q(status=appt_status)
            if appt_type:
                filters &= Q(appointment_type=appt_type)

            appointments = Appointment.objects.filter(filters).order_by('date', 'time_slot')
            data = []
            for a in appointments:
                data.append({
                    "id": a.id,
                    "appointment_id": a.appointment_id,
                    "patient_name": a.patient.user.get_full_name() or a.patient.user.username,
                    "patient_id": a.patient.patient_id,
                    "doctor_name": f"Dr. {a.doctor.user.get_full_name() or a.doctor.user.username}",
                    "department_name": a.department.name,
                    "date": a.date.strftime('%Y-%m-%d'),
                    "time": a.time_slot.strftime('%H:%M'),
                    "type": a.get_appointment_type_display(),
                    "status": a.get_status_display(),
                    "reason": a.reason
                })
            
            return Response({
                "report_type": "Appointment Report",
                "total_records": len(data),
                "data": data
            }, status=status.HTTP_200_OK)

        elif report_type == 'queue':
            q_status = request.query_params.get('queue_status')
            if q_status:
                queue_filters &= Q(status=q_status)

            queues = QueueEntry.objects.filter(queue_filters).order_by('arrival_time')
            data = []
            for q in queues:
                data.append({
                    "id": q.id,
                    "queue_id": q.queue_id,
                    "patient_name": q.patient.user.get_full_name() or q.patient.user.username,
                    "doctor_name": f"Dr. {q.doctor.user.get_full_name() or q.doctor.user.username}",
                    "queue_number": q.queue_number,
                    "arrival_time": q.arrival_time.strftime('%Y-%m-%d %H:%M:%S') if q.arrival_time else "",
                    "start_time": q.start_time.strftime('%H:%M:%S') if q.start_time else "",
                    "end_time": q.end_time.strftime('%H:%M:%S') if q.end_time else "",
                    "status": q.get_status_display(),
                    "wait_time_minutes": q.estimated_waiting_time,
                    "ml_wait_time_minutes": q.ml_estimated_waiting_time
                })
            
            return Response({
                "report_type": "Queue Report",
                "total_records": len(data),
                "data": data
            }, status=status.HTTP_200_OK)

        elif report_type == 'workload':
            # Workload grouped by doctor
            doctors = DoctorProfile.objects.filter(status='ACTIVE')
            if doctor_id:
                doctors = doctors.filter(id=doctor_id)
            if dept_code:
                doctors = doctors.filter(department__code=dept_code)

            data = []
            for d in doctors:
                doc_appts = Appointment.objects.filter(doctor=d).filter(filters)
                total = doc_appts.count()
                completed = doc_appts.filter(status='COMPLETED').count()
                cancelled = doc_appts.filter(status='CANCELLED').count()
                no_show = doc_appts.filter(status='NO_SHOW').count()
                
                # Average wait time
                doc_queues = QueueEntry.objects.filter(doctor=d).filter(queue_filters).filter(status='COMPLETED')
                total_wait = sum(q.estimated_waiting_time for q in doc_queues)
                avg_wait = total_wait / doc_queues.count() if doc_queues.exists() else 0

                data.append({
                    "doctor_id": d.doctor_id,
                    "doctor_name": f"Dr. {d.user.get_full_name() or d.user.username}",
                    "department": d.department.name,
                    "total_appointments": total,
                    "completed": completed,
                    "cancelled": cancelled,
                    "no_show": no_show,
                    "avg_waiting_time_minutes": round(avg_wait, 1)
                })

            return Response({
                "report_type": "Doctor Workload Report",
                "total_records": len(data),
                "data": data
            }, status=status.HTTP_200_OK)

        elif report_type == 'cancellation':
            # Highlight cancellations reasons and rates
            appts = Appointment.objects.filter(filters & Q(status='CANCELLED'))
            data = []
            for a in appts:
                data.append({
                    "appointment_id": a.appointment_id,
                    "patient_name": a.patient.user.get_full_name() or a.patient.user.username,
                    "doctor_name": f"Dr. {a.doctor.user.get_full_name() or a.doctor.user.username}",
                    "date": a.date.strftime('%Y-%m-%d'),
                    "time": a.time_slot.strftime('%H:%M'),
                    "cancellation_reason": a.cancellation_reason or "N/A"
                })

            return Response({
                "report_type": "Cancellation & No-Show Report",
                "total_records": len(data),
                "data": data
            }, status=status.HTTP_200_OK)

        else:
            return Response({"error": "Invalid report type specified. Choose 'appointment', 'queue', 'workload', or 'cancellation'."}, status=status.HTTP_400_BAD_REQUEST)
