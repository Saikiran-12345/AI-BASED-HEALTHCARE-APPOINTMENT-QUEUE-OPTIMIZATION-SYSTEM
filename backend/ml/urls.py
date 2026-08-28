from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    MLPredictionViewSet, 
    MLWaitingTimePredictView, 
    MLCancellationPredictView, 
    MLQueueLoadPredictView, 
    MLTrainModelsView
)

router = DefaultRouter()
router.register(r'logs', MLPredictionViewSet, basename='ml-logs')

urlpatterns = [
    path('predict-waiting-time/', MLWaitingTimePredictView.as_view(), name='ml_predict_waiting_time'),
    path('predict-cancellation/', MLCancellationPredictView.as_view(), name='ml_predict_cancellation'),
    path('predict-queue-load/', MLQueueLoadPredictView.as_view(), name='ml_predict_queue_load'),
    path('train/', MLTrainModelsView.as_view(), name='ml_train_models'),
    path('', include(router.urls)),
]
