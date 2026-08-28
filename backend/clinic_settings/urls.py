from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ClinicSettingViewSet

router = DefaultRouter()
router.register(r'', ClinicSettingViewSet, basename='clinic_settings')

urlpatterns = [
    path('', include(router.urls)),
]
