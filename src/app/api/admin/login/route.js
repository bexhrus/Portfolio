import { adminEmail, currentUser, publicUser } from "@/lib/adminAuth";
import { failure, field, json, readBody, serverError } from "@/lib/api";
import { authClient } from "@/lib/supabase";
import { DELETE as signOut } from "@/app/api/auth/route";

export async function GET() {
  try {
    return json({ authenticated: Boolean((await currentUser())?.isAdmin) });
  } catch (error) {
    return serverError("admin session", error);
  }
}

export async function POST(request) {
  try {
    const body = await readBody(request);
    const email = field(body?.email).toLowerCase();
    const password = body?.password;
    if (!adminEmail(email) || typeof password !== "string" || !password || password.length > 72) {
      return failure("Email yoki parol noto‘g‘ri.", 401);
    }
    const client = await authClient();
    if (!client) return failure("Kirish xizmati vaqtincha mavjud emas.", 503);
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error?.status === 429) return failure("Juda ko‘p urinish. Biroz kuting.", 429);
    if (error || !publicUser(data.user)?.isAdmin) return failure("Email yoki parol noto‘g‘ri.", 401);
    return json({ success: true, user: publicUser(data.user) });
  } catch (error) {
    return serverError("admin sign-in", error);
  }
}

export async function DELETE() {
  return signOut();
}
