from django.urls import path
from .views import PatientFlowAnalyticsView, DoctorWorkloadAnalyticsView, DepartmentAnalyticsView

urlpatterns = [
    path('patient-flow/', PatientFlowAnalyticsView.as_view(), name='analytics_patient_flow'),
    path('doctor-workload/', DoctorWorkloadAnalyticsView.as_view(), name='analytics_doctor_workload'),
    path('department/', DepartmentAnalyticsView.as_view(), name='analytics_department'),
]
