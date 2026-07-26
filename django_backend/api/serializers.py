from rest_framework import serializers
from .models import AttendeeProfile, ConnectionRecord

class AttendeeProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttendeeProfile
        fields = '__all__'

class ConnectionRecordSerializer(serializers.ModelSerializer):
    scanner_user_details = AttendeeProfileSerializer(source='scanner_user', read_only=True)
    scanned_user_details = AttendeeProfileSerializer(source='scanned_user', read_only=True)

    class Meta:
        model = ConnectionRecord
        fields = '__all__'
