import { currentUser } from "@/lib/adminAuth";
import { failure, json, readBody, rowId, serverError } from "@/lib/api";
import { orderStatuses } from "@/lib/orders";
import { database } from "@/lib/supabase";

export async function GET() {
  try {
    if (!(await currentUser())?.isAdmin) return failure("Ruxsat yo‘q.", 401);
    const { data: orders, error } = await database().from("orders")
      .select("id, tracking_code, name, phone, email, telegram, comment, tier, tech, discount, status, created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return json({ success: true, orders });
  } catch (error) {
    return serverError("admin orders", error);
  }
}

export async function PATCH(request) {
  try {
    if (!(await currentUser())?.isAdmin) return failure("Ruxsat yo‘q.", 401);
    const body = await readBody(request);
    if (!body || !rowId(body.id) || !orderStatuses.includes(body.status)) return failure("Buyurtma yoki holat yaroqsiz.");
    const { data, error } = await database().from("orders")
      .update({ status: body.status }).eq("id", body.id).select("id, status").maybeSingle();
    if (error) throw error;
    if (!data) return failure("Buyurtma topilmadi.", 404);
    return json({ success: true, data });
  } catch (error) {
    return serverError("admin order status", error);
  }
}
