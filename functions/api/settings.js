import { jsonResponse, getSessionUser } from "../_utils.js";

export async function onRequestPut(context) {
  const { request, env } = context;
  const user = await getSessionUser(request, env);
  if (!user) return jsonResponse({ error: "Not signed in" }, 401);

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResponse({ error: "Invalid request body" }, 400);
  }

  const target = Number(body.target) || 0;
  const currency = (body.currency || "£").toString().slice(0, 3);
  const categories = JSON.stringify(Array.isArray(body.categories) ? body.categories : []);

  await env.DB.prepare("UPDATE settings SET target = ?, currency = ?, categories = ? WHERE user_id = ?")
    .bind(target, currency, categories, user.id)
    .run();

  return jsonResponse({ ok: true });
}
