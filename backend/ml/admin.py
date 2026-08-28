from django.contrib import admin
from .models import MLPrediction

@admin.register(MLPrediction)
class MLPredictionAdmin(admin.ModelAdmin):
    list_display = ['prediction_type', 'created_at']
    list_filter = ['prediction_type', 'created_at']
    readonly_fields = ['prediction_type', 'input_features', 'prediction_output', 'actual_outcome', 'created_at']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
