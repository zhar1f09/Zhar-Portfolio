import { signSession } from "../../_lib/session.js";

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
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