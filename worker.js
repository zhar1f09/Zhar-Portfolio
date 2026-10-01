const enc = new TextEncoder();

/* ========== SESSION HELPERS ========== */
async function signSession(payload, secret) {
  const data = btoa(JSON.stringify(payload));
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
  return `${data}.${sigB64}`;
}
async function verifySession(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [data, sigB64] = token.split(".");
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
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
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

/* ========== REVIEW STORE ========== */
async function getReviews(env) {
  const raw = await env.REVIEWS.get("list");
  return raw ? JSON.parse(raw) : [];
}
async function saveReviews(env, list) {
  await env.REVIEWS.put("list", JSON.stringify(list.slice(0, 500)));
}

/* ========== ADMIN AUTH ========== */
function isAdmin(request, env) {
  const provided = request.headers.get("X-Admin-Token");
  return provided && env.ADMIN_TOKEN && provided === env.ADMIN_TOKEN;
}

/* ========== MAIN WORKER ========== */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    /* ============ DISCORD OAUTH ============ */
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

    if (path === "/api/auth/me") {
      const token = getCookie(request, "session");
      const user = await verifySession(token, env.SESSION_SECRET);
      if (!user || user.exp < Date.now()) return json({ user: null });
      return json({ user });
    }

    if (path === "/api/auth/logout") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/",
          "Set-Cookie": "session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
        },
      });
    }

    /* ============ PUBLIC REVIEWS ============ */
    if (path === "/api/reviews" && method === "GET") {
      const list = await getReviews(env);
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
      return json({ reviews: list });
    }

    if (path === "/api/reviews" && method === "POST") {
      const token = getCookie(request, "session");
      const user = await verifySession(token, env.SESSION_SECRET);
      if (!user || user.exp < Date.now()) return json({ error: "You must sign in with Discord first." }, 401);

      let body;
      try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400); }
      const stars = Math.max(1, Math.min(5, Number(body.stars) || 5));
      const text = String(body.text || "").trim().slice(0, 400);
      if (text.length < 8) return json({ error: "Review is too short." }, 400);

      const list = await getReviews(env);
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
      await saveReviews(env, list);
      return json({ ok: true });
    }

    /* ============ ADMIN REVIEWS ============ */
    if (path === "/api/admin/reviews" && method === "GET") {
      if (!isAdmin(request, env)) return json({ error: "Unauthorized" }, 401);
      const list = await getReviews(env);
      return json({ reviews: list });
    }

    if (path.startsWith("/api/admin/reviews/") && method === "DELETE") {
      if (!isAdmin(request, env)) return json({ error: "Unauthorized" }, 401);
      const id = decodeURIComponent(path.split("/").pop());
      const list = await getReviews(env);
      const filtered = list.filter(r => r.userId !== id && r.id !== id);
      await saveReviews(env, filtered);
      return json({ ok: true, removed: list.length - filtered.length });
    }

    if (path.startsWith("/api/admin/reviews/") && method === "PATCH") {
      if (!isAdmin(request, env)) return json({ error: "Unauthorized" }, 401);
      const id = decodeURIComponent(path.split("/").pop());
      let body;
      try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400); }
      const list = await getReviews(env);
      const idx = list.findIndex(r => r.userId === id || r.id === id);
      if (idx < 0) return json({ error: "Not found" }, 404);
      if (body.text != null) list[idx].text = String(body.text).slice(0, 400);
      if (body.stars != null) list[idx].stars = Math.max(1, Math.min(5, Number(body.stars)));
      if (body.name != null) list[idx].name = String(body.name).slice(0, 60);
      list[idx].editedAt = new Date().toISOString();
      await saveReviews(env, list);
      return json({ ok: true });
    }

    /* ============ SPOTIFY NOW PLAYING ============ */
    if (path === "/api/spotify/now-playing") {
      try {
        // 1. Refresh the access token
        const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": "Basic " + btoa(env.SPOTIFY_CLIENT_ID + ":" + env.SPOTIFY_CLIENT_SECRET),
          },
          body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: env.SPOTIFY_REFRESH_TOKEN,
          }),
        });

        if (!tokenRes.ok) {
          const err = await tokenRes.text();
          console.error("Token refresh failed:", err);
          return json({ error: "Token refresh failed", detail: err }, 500);
        }

        const tokenData = await tokenRes.json();
        const accessToken = tokenData.access_token;
        if (!accessToken) {
          return json({ error: "No access token", detail: tokenData }, 500);
        }

        // 2. Fetch currently playing
        const nowRes = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
          headers: { "Authorization": "Bearer " + accessToken },
        });

        if (nowRes.status === 204) {
          return json({ isPlaying: false });
        }

        const now = await nowRes.json();
        if (!now || !now.item) {
          return json({ isPlaying: false });
        }

        return json({
          isPlaying: now.is_playing,
          title: now.item.name,
          artist: now.item.artists.map(a => a.name).join(", "),
          album: now.item.album.name,
          albumArt: now.item.album.images[0]?.url || "",
          progress: now.progress_ms,
          duration: now.item.duration_ms,
        });
      } catch (err) {
        console.error("Spotify error:", err);
        return json({ error: "Spotify fetch failed", detail: String(err) }, 500);
      }
    }

    /* ============ STATIC ASSETS ============ */
    return env.ASSETS.fetch(request);
  },
};