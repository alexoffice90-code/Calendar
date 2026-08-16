import { jsonResponse, getSessionUser } from "../_utils.js";

export async function onRequestGet(context) {
  const { request, env } = context;
  const user = await getSessionUser(request, env);
  if (!user) return jsonResponse({ error: "Not signed in" }, 401);

  const settings = await env.DB.prepare("SELECT target, currency, categories FROM settings WHERE user_id = ?").bind(user.id).first();

  return jsonResponse({
    user: { id: user.id, email: user.email },
    settings: settings
      ? { target: settings.target, currency: settings.currency, categories: JSON.parse(settings.categories) }
      : { target: 8000, currency: "£", categories: [] },
  });
}
