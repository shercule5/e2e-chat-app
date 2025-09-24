from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json

app = FastAPI()

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

connections = {}
public_keys = {}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    username = None
    try:
        while True:
            data = await websocket.receive_text()
            data = json.loads(data)

            # Register user + public key
            if data["type"] == "register_key":
                username = data["username"]
                connections[username] = websocket
                public_keys[username] = data["public_key"]
                print(f"✅ Registered {username}")

                # Share this key with all other users
                for user, conn in connections.items():
                    if user != username:
                        await conn.send_text(json.dumps({
                            "type": "public_key",
                            "username": username,
                            "public_key": data["public_key"]
                        }))

                # Send all existing keys to new user
                for user, pubkey in public_keys.items():
                    if user != username:
                        await websocket.send_text(json.dumps({
                            "type": "public_key",
                            "username": user,
                            "public_key": pubkey
                        }))

            # Forward encrypted message
            elif data["type"] == "message":
                recipient = data["recipient"]
                if recipient in connections:
                    await connections[recipient].send_text(json.dumps(data))
                print(f"📩 {data['sender']} -> {recipient}: {data['ciphertext'][:50]}...")

    except WebSocketDisconnect:
        if username in connections:
            del connections[username]
            del public_keys[username]
            print(f"❌ {username} disconnected")

