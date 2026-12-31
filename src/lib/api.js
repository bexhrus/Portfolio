import { NextResponse } from "next/server";

export const json = (data, status = 200) => NextResponse.json(data, {
  status,
  headers: { "Cache-Control": "private, no-store" },
});

export function failure(message, status = 400) {
  return json({ success: false, error: message, message }, status);
}

export function serverError(scope, error) {
  console.error(`[${scope}]`, error.code || error.name || "request failed");
  return failure("Serverda xatolik yuz berdi. Qayta urinib ko‘ring.", 500);
}

export async function readBody(request) {
  if (!request.headers.get("content-type")?.includes("application/json")) return null;
  if (Number(request.headers.get("content-length")) > 16_384) return null;
  try {
    const text = await request.text();
    if (text.length > 16_384) return null;
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export function field(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function uuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}

export function rowId(value) {
  return uuid(value) || /^\d{1,19}$/.test(String(value ?? ""));
}
