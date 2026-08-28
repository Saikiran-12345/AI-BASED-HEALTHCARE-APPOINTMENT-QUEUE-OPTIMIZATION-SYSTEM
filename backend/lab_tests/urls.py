from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LabTestOrderViewSet

router = DefaultRouter()
router.register(r'', LabTestOrderViewSet, basename='lab_tests')

urlpatterns = [
    path('', include(router.urls)),
]
