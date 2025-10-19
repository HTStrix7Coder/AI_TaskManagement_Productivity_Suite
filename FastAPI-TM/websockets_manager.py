from fastapi import WebSocket
from typing import Dict, List

# user_id -> list of websockets
active_connections: Dict[int, List[WebSocket]] = {}

async def connect_user(user_id: int, websocket: WebSocket):
    await websocket.accept()
    if user_id not in active_connections:
        active_connections[user_id] = []
    active_connections[user_id].append(websocket)
    print(f"🟢 Stored WebSocket for user_id={user_id}. Total connections: {len(active_connections[user_id])}")

def disconnect_user(user_id: int, websocket: WebSocket):
    active_connections[user_id].remove(websocket)
    if not active_connections[user_id]:
        del active_connections[user_id]

async def send_notification(user_id: int, message: str):
    print(f"📤 Trying to notify user_id={user_id}: {message}")
    connections = active_connections.get(user_id, [])
    print(f"Found {len(connections)} connections")
    for ws in connections:
        await ws.send_text(message)

