import { signSession, getOrigin } from "../../lib/session.js";

export default async function handler(req, res) {
  const code = req.query.code;
  if (!code) return res.status(400).send("Missing code");

  const redirectUri = `${getOrigin(req)}/api/auth/callback`;

  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      client_secret: process.env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) return res.status(400).send("Token exchange failed");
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

  const cookie = signSession(payload, process.env.SESSION_SECRET);
  const isSecure = getOrigin(req).startsWith("https");

  res.writeHead(302, {
    Location: "/#reviews",
    "Set-Cookie": `session=${cookie}; Path=/; HttpOnly;${isSecure ? " Secure;" : ""} SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`,
  });
  res.end();
}