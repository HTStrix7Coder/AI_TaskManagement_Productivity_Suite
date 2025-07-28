import os
import django
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from django.core.asgi import get_asgi_application
import task.routing # type: ignore

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'TaskManager.settings')
django.setup()

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(
            task.routing.websocket_urlpatterns
        )
    ),
})
