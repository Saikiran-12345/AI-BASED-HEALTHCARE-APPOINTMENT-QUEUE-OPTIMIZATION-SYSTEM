from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/patients/', include('patients.urls')),
    path('api/doctors/', include('doctors.urls')),
    path('api/departments/', include('departments.urls')),
    path('api/appointments/', include('appointments.urls')),
    path('api/queues/', include('queues.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/audit/', include('audit.urls')),
    path('api/analytics/', include('analytics.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/ml/', include('ml.urls')),
    path('api/medical-records/', include('medical_records.urls')),
    path('api/prescriptions/', include('prescriptions.urls')),
    path('api/billing/', include('billing.urls')),
    path('api/lab-tests/', include('lab_tests.urls')),
    path('api/referrals/', include('referrals.urls')),
    path('api/feedbacks/', include('feedbacks.urls')),
    path('api/clinic-settings/', include('clinic_settings.urls')),
    path('api/telehealth/', include('telehealth.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
