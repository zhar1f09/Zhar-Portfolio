const enc = new TextEncoder();

// ---------- Session helpers ----------
async function signSession(payload, secret) {
  const data = btoa(JSON.stringify(payload));
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
  return `${data}.${sigB64}`;
}

async function verifySession(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [data, sigB64] = token.split(".");
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
  );
  const sig = Uint8Array.from(atob(sigB64), c => c.charCodeAt(0));
  const ok = await crypto.subtle.verify("HMAC", key, sig, enc.encode(data));
  if (!ok) return null;
  try { return JSON.parse(atob(data)); } catch { return null; }
}

function getCookie(request, name) {
  const c = request.headers.get("Cookie") || "";
  const m = c.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ---------- Main worker ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // --- Discord login ---
    if (path === "/api/auth/discord") {
      const redirectUri = `${url.origin}/api/auth/callback`;
      const params = new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "identify",
      });
      return Response.redirect(`https://discord.com/api/oauth2/authorize?${params}`, 302);
    }

    // --- Discord callback ---
    if (path === "/api/auth/callback") {
      const code = url.searchParams.get("code");
      if (!code) return new Response("Missing code", { status: 400 });

      const redirectUri = `${url.origin}/api/auth/callback`;
      const body = new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      });

      const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      if (!tokenRes.ok) return new Response("Token exchange failed", { status: 400 });
      const token = await tokenRes.json();

      const userRes = await fetch("https://discord.com/api/users/@me", {
        headers: { Authorization: `Bearer ${token.access_token}` },
      });
      const user = await userRes.json();

      const payload = {
        id: user.id,
        username: user.username,
        global_name: user.global_name || user.username,
        avatar: user.avatar,
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
      };
      const cookie = await signSession(payload, env.SESSION_SECRET);

      return new Response(null, {
        status: 302,
        headers: {
          Location: "/#reviews",
          "Set-Cookie": `session=${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${7*24*60*60}`,
        },
      });
    }

    // --- Who am I ---
    if (path === "/api/auth/me") {
      const token = getCookie(request, "session");
      const user = await verifySession(token, env.SESSION_SECRET);
      if (!user || user.exp < Date.now()) return json({ user: null });
      return json({ user });
    }

    // --- Reviews list ---
    if (path === "/api/reviews" && request.method === "GET") {
      const raw = await env.REVIEWS.get("list");
      const list = raw ? JSON.parse(raw) : [];
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
      return json({ reviews: list });
    }

    // --- Reviews post ---
    if (path === "/api/reviews" && request.method === "POST") {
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

    // --- Everything else → serve static assets ---
    return env.ASSETS.fetch(request);
  }
};