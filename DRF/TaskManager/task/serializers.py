from rest_framework import serializers
from .models import Task, TimeSheet
from dj_rest_auth.serializers import UserDetailsSerializer
from django.contrib.auth.models import User

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = '__all__'

class TimeSheetSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeSheet
        fields = '__all__'
        read_only_fields = ['user']