from django.db import models
from django.contrib.auth.models import User

class Task(models.Model):
    STATUS_CHOICES = [
        ('new', 'New'),
        ('planned', 'Planned'),
        ('en_route', 'En Route'),
        ('in_progress', 'In Progress'),
        ('on_hold', 'On Hold'),
        ('completed', 'Completed'),
    ]
    title = models.CharField(max_length=255)
    customer_name = models.CharField(max_length=255)
    location = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES)
    start_time = models.DateTimeField(blank=True, null=True)
    end_time = models.DateTimeField(blank=True, null=True)

    def __str__(self):
        return self.title
    
"""class User(AbstractUser):
    profile_image = models.ImageField(upload_to='profile_images/')
    department = models.CharField(max_length=255)
    phone_number = models.CharField(max_length=255)"""

class TimeSheet(models.Model):
    task = models.ForeignKey('Task', on_delete=models.CASCADE, related_name='timesheets')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    duration = models.IntegerField(help_text="Duration in seconds")
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"{self.task.title} - {self.duration} sec"
    