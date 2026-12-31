const apiBase = process.env.TELEGRAM_API_BASE_URL || "https://api.telegram.org";

export async function sendTelegram(chatId, text, replyMarkup) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId) return false;
  try {
    const response = await fetch(`${apiBase}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, reply_markup: replyMarkup }),
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok && (await response.json()).ok) return true;
    console.warn("[Telegram] Xabar yuborilmadi:", response.status);
  } catch {
    console.warn("[Telegram] Ulanishda xatolik.");
  }
  return false;
}

export function notifyOrder(order) {
  return sendTelegram(process.env.TELEGRAM_CHAT_ID, [
    `Yangi buyurtma #${order.tracking_code}`,
    `Paket: ${order.tier}`,
    `Ism: ${order.name}`,
    `Telefon: ${order.phone}`,
    `Email: ${order.email}`,
    order.telegram && `Telegram: ${order.telegram}`,
    order.comment && `Izoh: ${order.comment}`,
  ].filter(Boolean).join("\n"));
}

export function notifyReview(review) {
  return sendTelegram(process.env.TELEGRAM_CHAT_ID, [
    `Yangi sharh: ${review.rating}/5`,
    `Mijoz: ${review.name}`,
    review.comment,
  ].filter(Boolean).join("\n"));
}
