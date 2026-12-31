import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { database } from "./supabase";

export const challengeCookie = "portfolio-phone-verification";

export function normalizePhone(value, allowNational = true) {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[\s()-]/g, "").replace(/^\+/, "");
  if (/^998\d{9}$/.test(digits)) return `+${digits}`;
  if (allowNational && /^\d{9}$/.test(digits)) return `+998${digits}`;
  return null;
}

export async function createChallenge(phone, purpose) {
  const db = database();
  await db.from("phone_challenges").delete().lt("expires_at", new Date().toISOString());
  const { data: recent, error: lookupError } = await db.from("phone_challenges")
    .select("id")
    .eq("phone", phone)
    .eq("purpose", purpose)
    .gte("created_at", new Date(Date.now() - 20_000).toISOString())
    .limit(1)
    .maybeSingle();
  if (lookupError) throw lookupError;
  if (recent) return null;

  const botToken = randomBytes(24).toString("base64url");
  const browserToken = randomBytes(24).toString("base64url");
  const { data, error } = await db.from("phone_challenges")
    .insert({ phone, purpose, bot_token: botToken, browser_token: browserToken })
    .select("id")
    .single();
  if (error) throw error;

  const jar = await cookies();
  jar.set(challengeCookie, browserToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth",
    maxAge: 600,
  });
  return { challenge: data.id, botToken };
}

export async function getChallenge(id) {
  const token = (await cookies()).get(challengeCookie)?.value;
  if (!token) return null;
  const { data, error } = await database().from("phone_challenges")
    .select("verified_at, expires_at")
    .eq("id", id)
    .eq("browser_token", token)
    .is("consumed_at", null)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function consumeChallenge(id, purpose) {
  const token = (await cookies()).get(challengeCookie)?.value;
  if (!token) return null;
  const { data, error } = await database().from("phone_challenges")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("browser_token", token)
    .eq("purpose", purpose)
    .is("consumed_at", null)
    .not("verified_at", "is", null)
    .gt("expires_at", new Date().toISOString())
    .select("phone")
    .maybeSingle();
  if (error) throw error;
  return data;
}
