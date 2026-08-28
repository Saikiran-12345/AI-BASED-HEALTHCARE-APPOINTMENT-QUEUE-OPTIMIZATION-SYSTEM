from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db import transaction
from .models import DoctorProfile, DoctorSchedule
from departments.models import Department

User = get_user_model()

class DoctorUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'phone']


class DoctorProfileSerializer(serializers.ModelSerializer):
    user = DoctorUserSerializer(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)

    # Expose user fields for updates/writes
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)
    email = serializers.EmailField(source='user.email', required=False)
    phone = serializers.CharField(source='user.phone', required=False)

    class Meta:
        model = DoctorProfile
        fields = [
            'id', 'doctor_id', 'user', 'first_name', 'last_name', 'email', 'phone',
            'department', 'department_name', 'department_code', 
            'specialization', 'experience_years', 'status', 'created_at'
        ]
        read_only_fields = ['doctor_id', 'created_at']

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


class DoctorScheduleSerializer(serializers.ModelSerializer):
    doctor_name = serializers.SerializerMethodField(read_only=True)
    day_display = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = DoctorSchedule
        fields = [
            'id', 'doctor', 'doctor_name', 'day_of_week', 'day_display',
            'start_time', 'end_time', 'slot_duration', 
            'break_start', 'break_end', 'max_appointments', 'is_active'
        ]

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.get_full_name() or obj.doctor.user.username}"

    def validate(self, data):
        # Time validation: start must be before end
        if data['start_time'] >= data['end_time']:
            raise serializers.ValidationError("Start time must be before end time.")
        
        # Break validation: break_start and break_end must either both be blank or both be present, and break_start must be before break_end
        b_start = data.get('break_start')
        b_end = data.get('break_end')
        
        if (b_start and not b_end) or (not b_start and b_end):
            raise serializers.ValidationError("Both break start and break end times must be provided, or both left blank.")
            
        if b_start and b_end:
            if b_start >= b_end:
                raise serializers.ValidationError("Break start time must be before break end time.")
            if b_start < data['start_time'] or b_end > data['end_time']:
                raise serializers.ValidationError("Break times must fall within working hours.")
                
        return data
