import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const authKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function databaseConfigured() {
  return Boolean(supabaseUrl && serviceKey);
}

export function database() {
  if (!databaseConfigured()) throw new Error("Supabase database is not configured");
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function authClient() {
  if (!supabaseUrl || !authKey) return null;
  const jar = await cookies();
  return createServerClient(supabaseUrl, authKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updates) => {
        for (const { name, value, options } of updates) {
          jar.set(name, value, options);
        }
      },
    },
    cookieOptions: {
      name: "portfolio-session",
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 21 * 24 * 60 * 60,
    },
  });
}
