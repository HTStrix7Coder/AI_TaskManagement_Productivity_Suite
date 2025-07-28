from django.urls import path
from .views import PostListCreateView, PostDetailView,RegisterView

urlpatterns = [
    path('posts/', PostListCreateView.as_view(), name='post-list'),
    path('posts/<int:pk>/', PostDetailView.as_view(), name='post-detail'),
    path('register/', RegisterView.as_view(), name='register')
]
