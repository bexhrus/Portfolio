/**
 * @param {string} path
 * @param {{method?: string, body?: object, signal?: AbortSignal}} [options]
 */
export async function api(path, { method = "GET", body, signal } = {}) {
  const response = await fetch(`/api/${path}`, {
    method,
    signal,
    cache: "no-store",
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || data.success === false) {
    throw Object.assign(new Error(data?.message || ""), { status: response.status });
  }
  return data;
}

export function safeDestination(destination) {
  if (destination === "/#order" || destination === "/#services") return destination;
  return "/account";
}

export function accessLink(path, destination) {
  return destination === "/account" ? path : `${path}?next=${encodeURIComponent(destination)}`;
}
