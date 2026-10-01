import { verifySession, getCookie } from "../../_lib/session.js";

export async function onRequest({ request, env }) {
  const token = getCookie(request, "session");
  const user = await verifySession(token, env.SESSION_SECRET);
  if (!user || user.exp < Date.now()) return json({ user: null });
  return json({ user });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}