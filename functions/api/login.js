import { jsonResponse, verifyPassword, makeToken, sessionCookie, THIRTY_DAYS_SECONDS } from "../_utils.js";

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "Invalid request body" }, 400);
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  const user = await env.DB.prepare("SELECT id, email, password_hash FROM users WHERE email = ?").bind(email).first();
  if (!user) {
    return jsonResponse({ error: "Incorrect email or password" }, 401);
  }

  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) {
    return jsonResponse({ error: "Incorrect email or password" }, 401);
  }

  const token = makeToken();
  const now = new Date().toISOString();
  const expires = new Date(Date.now() + THIRTY_DAYS_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(token, user.id, now, expires).run();

  return jsonResponse({ id: user.id, email: user.email }, 200, { "Set-Cookie": sessionCookie(token, THIRTY_DAYS_SECONDS) });
}
