const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redisCmd(...parts) {
  if (!REDIS_URL || !REDIS_TOKEN) {
    throw new Error("Redis env vars missing");
  }
  const url = `${REDIS_URL}/${parts.map(encodeURIComponent).join("/")}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = await res.json();
  return data.result;
}

export async function getReviews() {
  const raw = await redisCmd("get", "reviews:list");
  if (!raw) return [];
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveReviews(list) {
  await redisCmd("set", "reviews:list", JSON.stringify(list.slice(0, 500)));
}