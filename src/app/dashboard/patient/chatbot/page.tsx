"use client";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { db } from "@/lib/firebase/client";
import { collection, addDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: newMessages, uid: user?.uid }),
    });

    const data = await res.json();
    setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-xl font-bold mb-4">Chat with AI</h1>
      <div className="border p-3 h-80 overflow-y-auto mb-4">
        {messages.map((m, idx) => (
          <p key={idx} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={m.role === "user" ? "bg-blue-100 p-2 rounded" : "bg-gray-100 p-2 rounded"}>
              {m.content}
            </span>
          </p>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="border p-2 flex-1"
          placeholder="Type your message..."
        />
        <Button onClick={sendMessage}>Send</Button>
      </div>
    </div>
  );
}
