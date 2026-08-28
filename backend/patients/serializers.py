from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db import transaction
from .models import PatientProfile

User = get_user_model()

class PatientUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'phone']


class PatientDetailsSerializer(serializers.ModelSerializer):
    user = PatientUserSerializer(read_only=True)
    
    # Expose user fields for updates/writes
    username = serializers.CharField(write_only=True, required=False)
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)
    email = serializers.EmailField(source='user.email', required=False)
    phone = serializers.CharField(source='user.phone', required=False)

    class Meta:
        model = PatientProfile
        fields = [
            'id', 'patient_id', 'user', 'username', 'first_name', 'last_name', 
            'email', 'phone', 'date_of_birth', 'gender', 'address', 
            'emergency_contact_name', 'emergency_contact_phone', 'registration_date'
        ]
        read_only_fields = ['patient_id', 'registration_date']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        
        with transaction.atomic():
            # Update user fields
            user = instance.user
            for attr, value in user_data.items():
                setattr(user, attr, value)
            user.save()
            
            # Update profile fields
            for attr, value in validated_data.items():
                setattr(instance, attr, value)
            instance.save()
            
        return instance
