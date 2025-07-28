from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, TimeSheetViewSet, WorksheetAISummaryView, user_info

router = DefaultRouter()
router.register('tasks', TaskViewSet)
router.register(r'timesheet', TimeSheetViewSet, basename='timesheet')

urlpatterns = [
    path('', include(router.urls)),
    path('ai-summary/', WorksheetAISummaryView.as_view(), name='ai-summary'),
    path('user-info/', user_info, name='user-info'),  # Remove 'api/' prefix here
]
