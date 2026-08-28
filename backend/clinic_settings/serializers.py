from rest_framework import serializers
from .models import ClinicSetting

class ClinicSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClinicSetting
        fields = ['id', 'key', 'value', 'description', 'updated_at']
