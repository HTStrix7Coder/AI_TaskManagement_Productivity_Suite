import asyncio
import websockets

async def test_ws():
    uri = "ws://localhost:8000/ws/notifications?token=1"
    async with websockets.connect(uri) as websocket:
        print("Connected!")
        await websocket.send("hello")  # Optional, triggers receive_text()
        await asyncio.sleep(5)

asyncio.run(test_ws())
