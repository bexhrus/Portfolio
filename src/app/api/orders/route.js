import { after } from "next/server";
import { currentUser } from "@/lib/adminAuth";
import { failure, json, readBody, serverError } from "@/lib/api";
import { createOrder, orderDetails } from "@/lib/orders";
import { database } from "@/lib/supabase";
import { notifyOrder } from "@/lib/telegram";

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return json({ orders: [], reviewCandidate: null });
    const db = database();
    const ordersQuery = db.from("orders").select("id, tracking_code, tier, status, created_at")
      .eq("account_id", user.id).order("created_at", { ascending: false }).limit(100);
    const latestCompleted = db.from("orders").select("id, tracking_code, tier")
      .eq("account_id", user.id).eq("status", "completed").is("reviewed_at", null)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    const [orders, candidate] = await Promise.all([ordersQuery, latestCompleted]);
    if (orders.error) throw orders.error;
    if (candidate.error) throw candidate.error;
    return json({ orders: orders.data, reviewCandidate: candidate.data });
  } catch (error) {
    return serverError("order history", error);
  }
}

export async function POST(request) {
  try {
    const body = await readBody(request);
    if (!body) return failure("So‘rov yaroqsiz.");
    const user = await currentUser();
    const details = orderDetails(body, user);
    if (!details) return failure("Buyurtma ma’lumotlarini tekshiring.");
    const order = await createOrder(database(), details, user?.id ?? null);
    after(async () => { await notifyOrder(order); });
    return json({ success: true, tracking_code: order.tracking_code }, 201);
  } catch (error) {
    return serverError("create order", error);
  }
}
