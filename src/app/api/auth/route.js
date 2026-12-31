import { currentUser, publicUser } from "@/lib/adminAuth";
import { failure, field, json, readBody, serverError, uuid } from "@/lib/api";
import { consumeChallenge, createChallenge, getChallenge, normalizePhone } from "@/lib/phoneAuth";
import { authClient, database } from "@/lib/supabase";

const authOffline = () => failure("Kirish xizmati vaqtincha mavjud emas.", 503);

export async function GET(request) {
  try {
    const challenge = request.nextUrl.searchParams.get("challenge");
    if (!challenge) return json({ user: await currentUser() });
    if (!uuid(challenge)) return failure("Tasdiqlash so‘rovi yaroqsiz.");
    const data = await getChallenge(challenge);
    if (!data) return failure("Tasdiqlash vaqti tugagan. Yangidan boshlang.", 410);
    return json({ verified: Boolean(data.verified_at), expiresAt: data.expires_at });
  } catch (error) {
    return serverError("auth info", error);
  }
}

async function startVerification(body) {
  const phone = normalizePhone(body.phone);
  if (!phone) return failure("Telefon raqamini +998 formatida kiriting.");
  const purpose = body.purpose || "signup";
  if (!["signup", "reset"].includes(purpose)) return failure("So‘rov yaroqsiz.");
  const botUsername = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{5,32}$/.test(botUsername) || !process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_WEBHOOK_SECRET) {
    return failure("Telegram tasdiqlashi hozircha mavjud emas.", 503);
  }
  const challenge = await createChallenge(phone, purpose);
  if (!challenge) return failure("20 soniyadan so‘ng qayta urinib ko‘ring.", 429);
  return json({
    challenge: challenge.challenge,
    telegramUrl: `https://t.me/${botUsername}?start=${challenge.botToken}`,
  });
}

async function signIn(client, phone, password, revokeOtherSessions = false) {
  const { data, error } = await client.auth.signInWithPassword({ phone, password });
  if (error?.status === 429) return failure("Juda ko‘p urinish. Biroz kuting.", 429);
  if (error || !data.user) return failure("Telefon yoki parol noto‘g‘ri.", 401);
  if (revokeOtherSessions) {
    const { error: revokeError } = await client.auth.signOut({ scope: "others" });
    if (revokeError) console.warn("[auth] Avvalgi sessiyalar bekor qilinmadi.");
  }
  return json({ success: true, user: publicUser(data.user) });
}

async function finishVerification(client, body) {
  const { challenge, action, password } = body;
  if (!uuid(challenge) || password.length < 8 || Buffer.byteLength(password) > 72 || password !== body.confirmPassword) {
    return failure("Bir xil parol kiriting. Parol kamida 8 belgi, ko‘pi bilan 72 bayt bo‘lsin.");
  }
  const firstName = field(body.firstName || body.name);
  const lastName = field(body.lastName);
  if (action === "signup" && (!firstName || (!lastName && !body.name) || firstName.length > 60 || lastName.length > 60)) {
    return failure("Ism va familiyani to‘g‘ri kiriting.");
  }
  const claimed = await consumeChallenge(challenge, action);
  if (!claimed) return failure("Telegram orqali telefoningizni tasdiqlang.", 403);

  const db = database();
  if (action === "signup") {
    const { error } = await db.auth.admin.createUser({
      phone: claimed.phone,
      password,
      phone_confirm: true,
      user_metadata: { name: [firstName, lastName].filter(Boolean).join(" ") },
    });
    if (error?.code === "phone_exists") return failure("Bu raqam ro‘yxatdan o‘tgan. Hisobingizga kiring.", 409);
    if (error) throw error;
  } else {
    const { data: accountId, error: lookupError } = await db.rpc("portfolio_phone_account", { p_phone: claimed.phone });
    if (lookupError) throw lookupError;
    if (!accountId) return failure("Bu raqam bilan hisob topilmadi.", 404);
    const { error } = await db.auth.admin.updateUserById(accountId, { password });
    if (error) throw error;
  }
  return signIn(client, claimed.phone, password, action === "reset");
}

export async function POST(request) {
  const body = await readBody(request);
  if (!body) return failure("So‘rov yaroqsiz.");
  try {
    if (body.action === "start") return await startVerification(body);
    const client = await authClient();
    if (!client) return authOffline();
    if (typeof body.password !== "string" || !body.password || body.password.length > 72) {
      return failure("To‘g‘ri parol kiriting.");
    }
    if (body.action === "signin") {
      const phone = normalizePhone(body.phone);
      return phone ? await signIn(client, phone, body.password) : failure("Telefon raqamini +998 formatida kiriting.");
    }
    if (body.action === "signup" || body.action === "reset") return await finishVerification(client, body);
    return failure("So‘rov yaroqsiz.");
  } catch (error) {
    return serverError("auth", error);
  }
}

export async function DELETE() {
  try {
    const client = await authClient();
    if (client) {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error && error.status >= 500) throw error;
    }
    return json({ success: true });
  } catch (error) {
    return serverError("signout", error);
  }
}
