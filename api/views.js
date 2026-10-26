const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redisCmd(...parts) {
  const url = `${REDIS_URL}/${parts.map(encodeURIComponent).join("/")}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = await res.json();
  return data.result;
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  try {
    // Get current views
    let views = Number(await redisCmd("get", "portfolio:views")) || 0;

    // Check if they already viewed it (using a cookie)
    const cookies = req.headers.cookie || "";
    const hasVisited = cookies.includes("visitor_id=");

    if (!hasVisited) {
      // Increment view if they are new
      views = await redisCmd("incr", "portfolio:views");
      
      // Set a cookie for 1 year so they don't inflate the counter
      const newCookie = `visitor_id=${Date.now()}-${Math.random().toString(36).substring(2)}; Path=/; Max-Age=31536000; SameSite=Lax`;
      res.setHeader("Set-Cookie", newCookie);
    }

    res.status(200).json({ count: views });
  } catch (err) {
    console.error("View counter error:", err);
    res.status(500).json({ count: 0 });
  }
}