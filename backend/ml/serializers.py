from rest_framework import serializers
from .models import MLPrediction

class MLPredictionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MLPrediction
        fields = ['id', 'prediction_type', 'input_features', 'prediction_output', 'actual_outcome', 'created_at']
        read_only_fields = fields
