from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DoctorReferralViewSet

router = DefaultRouter()
router.register(r'', DoctorReferralViewSet, basename='referrals')

urlpatterns = [
    path('', include(router.urls)),
]
