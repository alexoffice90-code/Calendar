import { jsonResponse, hashPassword, makeId, makeToken, sessionCookie, THIRTY_DAYS_SECONDS } from "../_utils.js";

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

  if (!email || !email.includes("@")) {
    return jsonResponse({ error: "Please enter a valid email address" }, 400);
  }
  if (!password || password.length < 6) {
    return jsonResponse({ error: "Password must be at least 6 characters" }, 400);
  }

  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) {
    return jsonResponse({ error: "An account with this email already exists" }, 409);
  }

  const id = makeId();
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();
  const defaultCategories = JSON.stringify([
    { id: "c1", name: "Full Day", price: 600 },
    { id: "c2", name: "Média", price: 200 },
    { id: "c3", name: "Minimum", price: 80 },
  ]);

  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)").bind(id, email, passwordHash, now),
      env.DB.prepare("INSERT INTO settings (user_id, target, currency, categories) VALUES (?, ?, ?, ?)").bind(id, 8000, "£", defaultCategories),
    ]);
  } catch (e) {
    return jsonResponse({ error: "Could not create account. Please try again." }, 500);
  }

  const token = makeToken();
  const expires = new Date(Date.now() + THIRTY_DAYS_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(token, id, now, expires).run();

  return jsonResponse({ id, email }, 200, { "Set-Cookie": sessionCookie(token, THIRTY_DAYS_SECONDS) });
}
