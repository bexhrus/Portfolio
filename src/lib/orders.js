import { randomInt } from "node:crypto";
import { field } from "./api";

const trackingAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const orderStatuses = ["pending", "approved", "completed", "rejected"];

function trackingCode() {
  return Array.from({ length: 6 }, () => trackingAlphabet[randomInt(trackingAlphabet.length)]).join("");
}

export function orderDetails(body, user) {
  const details = {
    name: field(body.name) || user?.name || "",
    phone: field(body.phone) || user?.phone || "",
    email: field(body.email).toLowerCase() || user?.email || "",
    telegram: field(body.telegram),
    comment: field(body.comment),
    tier: field(body.tier),
    tech: field(body.tech),
    discount: field(body.discount) || "0$",
  };
  const phoneDigits = details.phone.replace(/[\s()+.\-]/g, "");
  if (!details.name || details.name.length > 121 || !/^\d{7,15}$/.test(phoneDigits) ||
      details.phone.length > 32 || details.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
    return null;
  }
  if (details.telegram.length > 64 || details.comment.length > 2000 ||
      !details.tier || details.tier.length > 72 || !details.tech || details.tech.length > 150 || details.discount.length > 24) {
    return null;
  }
  return details;
}

export async function createOrder(db, details, accountId) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = trackingCode();
    const { error } = await db.from("orders").insert({
      ...details,
      account_id: accountId,
      tracking_code: code,
      status: "pending",
    });
    if (!error) return { ...details, tracking_code: code };
    if (error.code !== "23505") throw error;
  }
  throw new Error("Tracking code collision");
}
