import { verifySession, getCookie } from "../../lib/session.js";

export default function handler(req, res) {
  const token = getCookie(req, "session");
  const user = verifySession(token, process.env.SESSION_SECRET);
  if (!user || user.exp < Date.now()) return res.json({ user: null });
  return res.json({ user });
}