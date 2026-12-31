import { authClient } from "./supabase";

export function adminEmail(email) {
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(email && allowed.includes(email.toLowerCase()));
}

export function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: typeof user.user_metadata?.name === "string" ? user.user_metadata.name.trim().slice(0, 121) : "",
    phone: user.phone ? `+${user.phone.replace(/^\+/, "")}` : null,
    email: user.email || null,
    isAdmin: Boolean(user.email_confirmed_at && adminEmail(user.email)),
  };
}

export async function currentUser() {
  const client = await authClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error && (error.status >= 500 || error.name === "AuthRetryableFetchError")) throw error;
  return publicUser(data?.user);
}
