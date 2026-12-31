import { timingSafeEqual } from "node:crypto";
import { failure, json, readBody, serverError } from "@/lib/api";
import { normalizePhone } from "@/lib/phoneAuth";
import { database } from "@/lib/supabase";
import { sendTelegram } from "@/lib/telegram";

function authenticWebhook(request) {
  const want = process.env.TELEGRAM_WEBHOOK_SECRET;
  const got = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!want) return false;
  const expected = Buffer.from(want);
  const provided = Buffer.from(got);
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}

async function startChat(db, chat, botToken, now) {
  const { data, error } = await db.from("phone_challenges")
    .update({ telegram_chat_id: chat })
    .eq("bot_token", botToken)
    .or(`telegram_chat_id.is.null,telegram_chat_id.eq.${chat}`)
    .is("verified_at", null)
    .is("consumed_at", null)
    .gt("expires_at", now)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) return sendTelegram(chat, "Tasdiqlash havolasi yaroqsiz yoki muddati tugagan. Saytdan yangi havola oling.");
  return sendTelegram(chat, "Portfolio hisobingizni tasdiqlash uchun o‘zingizning telefon raqamingizni ulashing. Havolani o‘zingiz ochgan bo‘lsangizgina davom eting.", {
    keyboard: [[{ text: "Telefon raqamimni ulashish", request_contact: true }]],
    resize_keyboard: true,
    one_time_keyboard: true,
  });
}

async function verifyContact(db, chat, phone, now) {
  const { data: challenge, error } = await db.from("phone_challenges")
    .select("id, phone, verified_at, consumed_at")
    .eq("telegram_chat_id", chat)
    .gt("expires_at", now)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!challenge) return sendTelegram(chat, "Avval saytdagi tasdiqlash havolasini oching.");
  if (challenge.verified_at || challenge.consumed_at) return true;
  if (challenge.phone !== phone) return sendTelegram(chat, "Bu telefon raqami saytda kiritilgan raqamga mos kelmadi.");

  const { error: verifyError } = await db.from("phone_challenges")
    .update({ verified_at: now })
    .eq("id", challenge.id)
    .is("verified_at", null);
  if (verifyError) throw verifyError;
  return sendTelegram(chat, "Telefon raqami tasdiqlandi. Davom etish uchun saytga qayting.", { remove_keyboard: true });
}

export async function POST(request) {
  if (!authenticWebhook(request)) return failure("Ruxsat yo‘q.", 401);
  const body = await readBody(request);
  if (!body) return failure("So‘rov yaroqsiz.");
  const message = body.message;
  const chat = message?.chat?.id;
  if (message?.chat?.type !== "private" || !Number.isSafeInteger(chat) || message.from?.id !== chat) {
    return json({ ok: true });
  }
  const botToken = typeof message.text === "string"
    ? message.text.match(/^\/start ([A-Za-z0-9_-]{32})$/)?.[1]
    : null;
  try {
    const now = new Date().toISOString();
    if (botToken) {
      const sent = await startChat(database(), chat, botToken, now);
      if (!sent) return failure("Telegram vaqtincha mavjud emas.", 503);
    } else if (message.contact?.user_id === chat) {
      const phone = normalizePhone(message.contact.phone_number, false);
      if (phone) await verifyContact(database(), chat, phone, now);
    }
    return json({ ok: true });
  } catch (error) {
    return serverError("telegram webhook", error);
  }
}
