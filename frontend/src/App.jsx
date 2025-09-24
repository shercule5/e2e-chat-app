import React, { useState, useEffect, useRef } from "react";
import forge from "node-forge";

function App() {
  const [username, setUsername] = useState("");
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const ws = useRef(null);
  const keys = useRef(null);
  const publicKeys = useRef({});

  useEffect(() => {
    ws.current = new WebSocket("ws://127.0.0.1:8000/ws");

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Register public keys from server
      if (data.type === "public_key") {
        publicKeys.current[data.username] = forge.pki.publicKeyFromPem(data.public_key);
      }

      // Handle incoming encrypted messages
      if (data.type === "message") {
        try {
          const decrypted = keys.current.privateKey.decrypt(
            forge.util.decode64(data.ciphertext),
            "RSA-OAEP"
          );
          setChat((prev) => [...prev, `${data.sender} → me: ${decrypted}`]);
        } catch (err) {
          console.error("Decryption failed", err);
        }
      }
    };

    return () => ws.current.close();
  }, []);

  const register = () => {
    // Generate RSA keys if not already
    if (!keys.current) {
      const pair = forge.pki.rsa.generateKeyPair({ bits: 2048 });
      keys.current = pair;
    }

    ws.current.send(
      JSON.stringify({
        type: "register_key",
        username,
        public_key: forge.pki.publicKeyToPem(keys.current.publicKey),
      })
    );
  };

  const sendMessage = () => {
    if (!publicKeys.current[recipient]) {
      alert(`No public key for ${recipient}`);
      return;
    }

    // Encrypt with recipient's public key
    const ciphertext = forge.util.encode64(
      publicKeys.current[recipient].encrypt(message, "RSA-OAEP")
    );

    ws.current.send(
      JSON.stringify({
        type: "message",
        sender: username,
        recipient,
        ciphertext,
      })
    );

    setChat((prev) => [...prev, `Me → ${recipient}: ${message}`]);
    setMessage("");
  };

  return (
    <div style={{ padding: "20px", background: "#111", color: "#fff", height: "100vh" }}>
      <h2>🔐 E2E Encrypted Chat</h2>

      <div>
        <input
          placeholder="Your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button onClick={register}>Register</button>
      </div>

      <div>
        <input
          placeholder="Recipient username"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
        />
        <input
          placeholder="Type a message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button onClick={sendMessage}>Send</button>
      </div>

      <div style={{ marginTop: "20px", background: "#222", padding: "10px" }}>
        <h3>Chat</h3>
        {chat.map((c, i) => (
          <div key={i}>{c}</div>
        ))}
      </div>
    </div>
  );
}

export default App;
