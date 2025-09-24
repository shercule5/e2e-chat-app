"# E2E Encrypted Chat App" 
# 🔐 E2E Encrypted Chat App

A simple **end-to-end encrypted chat** built with **React (frontend)** and **FastAPI WebSockets (backend)**.  
Messages are encrypted in the browser with **RSA-OAEP** using [node-forge](https://github.com/digitalbazaar/forge).  
The backend only relays ciphertext — it never sees decrypted messages.

---

## 🚀 Features
- 🔑 RSA keypair generated per user (in browser)  
- 🔒 Messages encrypted with recipient’s public key  
- 📬 Messages decrypted with private key in browser  
- 🌐 Backend only relays ciphertext (zero knowledge)  
- ✅ Multi-user support with WebSocket connections  

---

## 📦 Setup

### Backend (FastAPI)
```sh
cd backend
pip install fastapi uvicorn
uvicorn app:app --reload
