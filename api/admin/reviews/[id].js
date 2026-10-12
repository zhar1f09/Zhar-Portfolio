import { getReviews, saveReviews } from "../../../lib/redis.js";

export default async function handler(req, res) {
  const token = req.headers["x-admin-token"];
  if (!token || token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const id = req.query.id;
  const list = await getReviews();

  if (req.method === "DELETE") {
    const filtered = list.filter(r => r.userId !== id && r.id !== id);
    await saveReviews(filtered);
    return res.json({ ok: true, removed: list.length - filtered.length });
  }

  if (req.method === "PATCH") {
    const idx = list.findIndex(r => r.userId === id || r.id === id);
    if (idx < 0) return res.status(404).json({ error: "Not found" });

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    if (body.text != null) list[idx].text = String(body.text).slice(0, 400);
    if (body.stars != null) list[idx].stars = Math.max(1, Math.min(5, Number(body.stars)));
    if (body.name != null) list[idx].name = String(body.name).slice(0, 60);
    list[idx].editedAt = new Date().toISOString();

    await saveReviews(list);
    return res.json({ ok: true });
  }

  res.status(405).json({ error: "Method not allowed" });
}