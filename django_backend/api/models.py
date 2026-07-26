from django.db import models
import uuid

class AttendeeProfile(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=uuid.uuid4)
    name = models.CharField(max_length=128)
    role = models.CharField(max_length=128)
    company = models.CharField(max_length=128)
    industry = models.CharField(max_length=128)
    bio = models.TextField(blank=True, default='')
    looking_for = models.JSONField(default=list)
    offering = models.JSONField(default=list)
    email = models.EmailField(blank=True, default='')
    avatar = models.URLField(blank=True, default='')
    qr_code_id = models.CharField(max_length=128, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.role} @ {self.company})"

class ConnectionRecord(models.Model):
    id = models.CharField(max_length=64, primary_key=True, default=uuid.uuid4)
    scanner_user = models.ForeignKey(AttendeeProfile, on_delete=models.CASCADE, related_name='scans_made')
    scanned_user = models.ForeignKey(AttendeeProfile, on_delete=models.CASCADE, related_name='scans_received')
    note = models.TextField(blank=True, default='')
    location = models.CharField(max_length=128, default='Tech Innovation Hall B')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.scanner_user.name} connected with {self.scanned_user.name}"
