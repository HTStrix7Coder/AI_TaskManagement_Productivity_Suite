import json
from channels.generic.websocket import AsyncWebsocketConsumer

class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add("notifications", self.channel_name)  # type: ignore
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard("notifications", self.channel_name) # type: ignore

    async def receive(self, text_data):
        pass  # We don't need to receive from frontend for now

    async def send_task_notification(self, event):
        await self.send(text_data=json.dumps({
            'message': event['message']
        }))
