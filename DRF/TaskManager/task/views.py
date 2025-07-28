from rest_framework import viewsets,permissions
from rest_framework.permissions import IsAuthenticated
from .models import Task,TimeSheet
from .serializers import TaskSerializer,TimeSheetSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
import requests
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth.models import User
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        status = self.request.query_params.get('status') # pyright: ignore[reportAttributeAccessIssue]
        queryset = Task.objects.all()
        if status == 'open':
            return queryset.filter(status__in=['new', 'planned', 'on_hold', 'en_route'])
        elif status:
            return queryset.filter(status=status)
        return queryset

    def perform_create(self, serializer):
        task = serializer.save()
        # WebSocket notification
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)( # type: ignore
            "notifications",
            {
                "type": "send_task_notification",
                "message": f"🆕 New Task Created: {task.title}",
            }
        )

class TimeSheetViewSet(viewsets.ModelViewSet):
    queryset = TimeSheet.objects.all()
    serializer_class = TimeSheetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class WorksheetAISummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        task_title = request.data.get("title", "").strip()
        location = request.data.get("location", "").strip()
        customer = request.data.get("customer", "").strip()
        notes = request.data.get("notes", "").strip()

        if not task_title:
            return Response({"error": "Task title is required."}, status=400)

        prompt = f"""
Task Details:
- Title: {task_title}
- Location: {location}
- Customer: {customer}
- Current Notes: {notes}

Write a professional worksheet summary for this task. Also the summary should be less than 2 lines.Note[important] : Don't Give Heading Just Content
""".strip()

        lm_payload = {
            "model": "google/gemma-3-12b",
            "messages": [
                {"role": "system", "content": "You are a helpful assistant that writes field service summaries."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 300
        }

        try:
            response = requests.post("http://localhost:1234/v1/chat/completions", json=lm_payload)
            response.raise_for_status()
            result = response.json()
            summary = result["choices"][0]["message"]["content"]
            return Response({"summary": summary.strip()})
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({"error": str(e)}, status=500)
#for getting User details
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_info(request):
    user = request.user
    return Response({
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    })