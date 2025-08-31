import type { NextApiRequest, NextApiResponse } from "next";
import { adminAuth } from "@/lib/firebase/admin";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: "Missing ID token" });

    // Verify ID token from client
    const decoded = await adminAuth.verifyIdToken(idToken);

    // Session cookie options
    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    // Manually set cookie header (no "cookie" lib needed)
    res.setHeader("Set-Cookie", `__session=${sessionCookie}; HttpOnly; Path=/; Max-Age=${expiresIn / 1000}; SameSite=Lax; Secure`);

    return res.json({ status: "success", uid: decoded.uid });
  } catch (err: any) {
    return res.status(401).json({ error: "Unauthorized", details: err.message });
  }
}
