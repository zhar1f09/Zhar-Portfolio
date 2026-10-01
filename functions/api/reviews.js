import { verifySession, getCookie } from "../_lib/session.js";

export async function onRequestGet({ env }) {
  const raw = await env.REVIEWS.get("list");
  const list = raw ? JSON.parse(raw) : [];
  list.sort((a, b) => new Date(b.date) - new Date(a.date));
  return json({ reviews: list });
}

export async function onRequestPost({ request, env }) {
  const token = getCookie(request, "session");
  const user = await verifySession(token, env.SESSION_SECRET);
  if (!user || user.exp < Date.now()) {
    return json({ error: "You must sign in with Discord first." }, 401);
  }

  let body;
  try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400); }

  const stars = Math.max(1, Math.min(5, Number(body.stars) || 5));
  const text = String(body.text || "").trim().slice(0, 400);
  if (text.length < 8) return json({ error: "Review is too short." }, 400);

  const raw = await env.REVIEWS.get("list");
  const list = raw ? JSON.parse(raw) : [];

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

  await env.REVIEWS.put("list", JSON.stringify(list.slice(0, 200)));
  return json({ ok: true });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}