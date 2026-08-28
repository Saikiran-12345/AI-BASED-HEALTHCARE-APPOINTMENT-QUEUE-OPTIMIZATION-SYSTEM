from django.db import models
from django.conf import settings

class MLPrediction(models.Model):
    PREDICTION_TYPES = (
        ('WAITING_TIME', 'Waiting-Time Prediction'),
        ('CANCELLATION', 'Cancellation Probability'),
        ('QUEUE_LOAD', 'Queue-Load Forecasting'),
    )

    prediction_type = models.CharField(max_length=30, choices=PREDICTION_TYPES)
    input_features = models.JSONField(help_text="JSON mapping of features used for inference")
    prediction_output = models.JSONField(help_text="JSON mapping of model output values/estimates")
    actual_outcome = models.JSONField(null=True, blank=True, help_text="JSON mapping of the actual observed values")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'ML Prediction'
        verbose_name_plural = 'ML Predictions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_prediction_type_display()} - {self.created_at.strftime('%Y-%m-%d %H:%M:%S')}"
