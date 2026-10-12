import { getReviews } from "../../../lib/redis.js";

export default async function handler(req, res) {
  const token = req.headers["x-admin-token"];
  if (!token || token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const list = await getReviews();
  list.sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json({ reviews: list });
}