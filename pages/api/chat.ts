import type { NextApiRequest, NextApiResponse } from "next";
import { db } from "@/lib/firebase/client";
import { doc, setDoc } from "firebase/firestore";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { messages, uid } = req.body;

  // Prepare Gemini API request
  const prompt = `
You are a mental health assistant. A patient answered a survey on mental wellbeing:
${JSON.stringify(messages.filter((m:any)=>m.role==="system" || m.role==="survey"))}

They are now chatting with you. Respond empathetically and ask clarifying questions if needed.
Conversation so far:
${messages.map((m: any) => `${m.role}: ${m.content}`).join("\n")}
  `;

  const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateText?key=" + process.env.GOOGLE_API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });

  const data = await geminiRes.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I could not generate a response.";

  // Store chat log
  if (uid) {
    await setDoc(doc(db, "patients", uid, "chats", "latest"), { messages, updatedAt: Date.now() });
  }

  res.json({ reply });
}
