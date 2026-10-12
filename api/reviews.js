import { verifySession, getCookie } from "../lib/session.js";
import { getReviews, saveReviews } from "../lib/redis.js";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const list = await getReviews();
    list.sort((a, b) => new Date(b.date) - new Date(a.date));
    return res.json({ reviews: list });
  }

  if (req.method === "POST") {
    const token = getCookie(req, "session");
    const user = verifySession(token, process.env.SESSION_SECRET);
    if (!user || user.exp < Date.now()) {
      return res.status(401).json({ error: "You must sign in with Discord first." });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const stars = Math.max(1, Math.min(5, Number(body.stars) || 5));
    const text = String(body.text || "").trim().slice(0, 400);
    if (text.length < 8) return res.status(400).json({ error: "Review is too short." });

    const list = await getReviews();
    const idx = list.findIndex(r => r.userId === user.id);
    const entry = {
      userId: user.id,
      username: user.username,
      name: user.global_name || user.username,
      avatar: user.avatar,
      stars, text,
      date: new Date().toISOString(),
    };
    if (idx >= 0) list[idx] = entry; else list.unshift(entry);
    await saveReviews(list);
    return res.json({ ok: true });
  }

  res.status(405).json({ error: "Method not allowed" });
}