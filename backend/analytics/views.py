from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from django.db.models import Count, Avg, F
from django.utils import timezone
from datetime import timedelta
from appointments.models import Appointment
from queues.models import QueueEntry
from doctors.models import DoctorProfile
from departments.models import Department
from accounts.permissions import IsMedicalStaff, IsAdminUser

class PatientFlowAnalyticsView(APIView):
    permission_classes = [IsMedicalStaff]

    def get(self, request):
        today = timezone.localdate()
        thirty_days_ago = today - timedelta(days=30)

        # 1. Appointments per day (past 30 days)
        daily_appts = Appointment.objects.filter(
            date__range=[thirty_days_ago, today]
        ).values('date').annotate(count=Count('id')).order_by('date')

        # 2. Appointments by Department load
        dept_load = Appointment.objects.filter(
            date__range=[thirty_days_ago, today]
        ).values('department__name', 'department__code').annotate(count=Count('id')).order_by('-count')

        # 3. Appointments by Doctor load
        doc_load = Appointment.objects.filter(
            date__range=[thirty_days_ago, today]
        ).values('doctor__id', 'doctor__user__first_name', 'doctor__user__last_name').annotate(count=Count('id')).order_by('-count')
        
        formatted_doc_load = []
        for d in doc_load:
            formatted_doc_load.append({
                "doctor_id": d['doctor__id'],
                "doctor_name": f"Dr. {d['doctor__user__first_name']} {d['doctor__user__last_name']}",
                "count": d['count']
            })

        # 4. Peak Hours Analysis (based on time slots)
        peak_hours = Appointment.objects.filter(
            date__range=[thirty_days_ago, today]
        ).values('time_slot').annotate(count=Count('id')).order_by('-count')[:5]

        formatted_peak_hours = []
        for p in peak_hours:
            formatted_peak_hours.append({
                "time": p['time_slot'].strftime('%H:%M'),
                "count": p['count']
            })

        # 5. Average Waiting Time & Consultation Durations from Queue Entries
        queue_data = QueueEntry.objects.filter(
            arrival_time__date__range=[thirty_days_ago, today],
            status='COMPLETED'
        )

        total_wait = 0
        total_consult = 0
        count = queue_data.count()

        for q in queue_data:
            total_wait += q.estimated_waiting_time
            if q.start_time and q.end_time:
                duration = (q.end_time - q.start_time).total_seconds() / 60
                total_consult += duration

        avg_wait = total_wait / count if count > 0 else 0
        avg_consult = total_consult / count if count > 0 else 0

        # General completion rates
        total_appts = Appointment.objects.filter(date__range=[thirty_days_ago, today]).count()
        completed_appts = Appointment.objects.filter(date__range=[thirty_days_ago, today], status='COMPLETED').count()
        cancelled_appts = Appointment.objects.filter(date__range=[thirty_days_ago, today], status='CANCELLED').count()
        noshow_appts = Appointment.objects.filter(date__range=[thirty_days_ago, today], status='NO_SHOW').count()

        completion_rate = (completed_appts / total_appts * 100) if total_appts > 0 else 0
        cancellation_rate = (cancelled_appts / total_appts * 100) if total_appts > 0 else 0
        noshow_rate = (noshow_appts / total_appts * 100) if total_appts > 0 else 0

        return Response({
            "daily_appointments": list(daily_appts),
            "department_load": list(dept_load),
            "doctor_load": formatted_doc_load,
            "peak_hours": formatted_peak_hours,
            "avg_waiting_time_minutes": round(avg_wait, 1),
            "avg_consultation_time_minutes": round(avg_consult, 1),
            "total_appointments": total_appts,
            "rates": {
                "completion_rate": round(completion_rate, 1),
                "cancellation_rate": round(cancellation_rate, 1),
                "noshow_rate": round(noshow_rate, 1)
            }
        }, status=status.HTTP_200_OK)


class DoctorWorkloadAnalyticsView(APIView):
    permission_classes = [IsMedicalStaff]

    def get(self, request):
        doctor_id = request.query_params.get('doctor')
        
        # If doctor calls, default to their profile. If staff/admin calls, they can specify.
        if request.user.role == 'DOCTOR':
            try:
                doctor = DoctorProfile.objects.get(user=request.user)
            except DoctorProfile.DoesNotExist:
                return Response({"error": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            if not doctor_id:
                return Response({"error": "Please specify a 'doctor' ID query parameter."}, status=status.HTTP_400_BAD_REQUEST)
            try:
                doctor = DoctorProfile.objects.get(id=doctor_id)
            except DoctorProfile.DoesNotExist:
                return Response({"error": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)

        today = timezone.localdate()
        thirty_days_ago = today - timedelta(days=30)

        # 1. Counts
        appts = Appointment.objects.filter(doctor=doctor, date__range=[thirty_days_ago, today])
        total = appts.count()
        completed = appts.filter(status='COMPLETED').count()
        cancelled = appts.filter(status='CANCELLED').count()
        noshow = appts.filter(status='NO_SHOW').count()

        # 2. Durations
        queue_data = QueueEntry.objects.filter(
            doctor=doctor,
            arrival_time__date__range=[thirty_days_ago, today],
            status='COMPLETED'
        )

        total_wait = 0
        total_consult = 0
        count_completed = queue_data.count()

        for q in queue_data:
            total_wait += q.estimated_waiting_time
            if q.start_time and q.end_time:
                total_consult += (q.end_time - q.start_time).total_seconds() / 60

        avg_wait = total_wait / count_completed if count_completed > 0 else 0
        avg_consult = total_consult / count_completed if count_completed > 0 else 0

        # 3. Load by day of week
        dow_load = appts.values('date').annotate(count=Count('id'))
        dow_totals = [0] * 7
        dow_counts = [0] * 7
        for d in dow_load:
            # get day of week (0=Mon, 6=Sun)
            day_idx = d['date'].weekday()
            dow_totals[day_idx] += d['count']
            dow_counts[day_idx] += 1
            
        dow_avg = []
        days_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        for i in range(7):
            avg_val = dow_totals[i] / dow_counts[i] if dow_counts[i] > 0 else 0
            dow_avg.append({
                "day": days_names[i],
                "average_appointments": round(avg_val, 1)
            })

        return Response({
            "doctor_id": doctor.id,
            "doctor_name": f"Dr. {doctor.user.get_full_name() or doctor.user.username}",
            "stats": {
                "total_appointments_past_30_days": total,
                "completed": completed,
                "cancelled": cancelled,
                "noshow": noshow,
                "avg_waiting_time_minutes": round(avg_wait, 1),
                "avg_consultation_time_minutes": round(avg_consult, 1)
            },
            "day_of_week_average": dow_avg
        }, status=status.HTTP_200_OK)


class DepartmentAnalyticsView(APIView):
    permission_classes = [IsMedicalStaff]

    def get(self, request):
        dept_code = request.query_params.get('department')
        if not dept_code:
            return Response({"error": "Please specify a 'department' code query parameter."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            dept = Department.objects.get(code=dept_code)
        except Department.DoesNotExist:
            return Response({"error": "Department not found."}, status=status.HTTP_404_NOT_FOUND)

        today = timezone.localdate()
        thirty_days_ago = today - timedelta(days=30)

        appts = Appointment.objects.filter(department=dept, date__range=[thirty_days_ago, today])
        total = appts.count()
        completed = appts.filter(status='COMPLETED').count()
        cancelled = appts.filter(status='CANCELLED').count()
        noshow = appts.filter(status='NO_SHOW').count()

        # Waiting time
        queues = QueueEntry.objects.filter(
            department=dept,
            arrival_time__date__range=[thirty_days_ago, today],
            status='COMPLETED'
        )

        total_wait = 0
        q_count = queues.count()
        for q in queues:
            total_wait += q.estimated_waiting_time
        
        avg_wait = total_wait / q_count if q_count > 0 else 0

        # Load by doctor inside department
        doc_stats = Appointment.objects.filter(
            department=dept,
            date__range=[thirty_days_ago, today]
        ).values('doctor__id', 'doctor__user__first_name', 'doctor__user__last_name').annotate(count=Count('id'))

        formatted_doc_stats = []
        for ds in doc_stats:
            formatted_doc_stats.append({
                "doctor_id": ds['doctor__id'],
                "doctor_name": f"Dr. {ds['doctor__user__first_name']} {ds['doctor__user__last_name']}",
                "count": ds['count']
            })

        return Response({
            "department_code": dept.code,
            "department_name": dept.name,
            "stats": {
                "total_appointments_past_30_days": total,
                "completed": completed,
                "cancelled": cancelled,
                "noshow": noshow,
                "avg_waiting_time_minutes": round(avg_wait, 1)
            },
            "doctor_workload": formatted_doc_stats
        }, status=status.HTTP_200_OK)
