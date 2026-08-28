from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TelehealthSessionViewSet

router = DefaultRouter()
router.register(r'', TelehealthSessionViewSet, basename='telehealth')

urlpatterns = [
    path('', include(router.urls)),
]
