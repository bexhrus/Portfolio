import { currentUser } from "@/lib/adminAuth";
import { failure, json, readBody, serverError, uuid } from "@/lib/api";
import { database } from "@/lib/supabase";

export async function GET() {
  try {
    if (!(await currentUser())?.isAdmin) return failure("Ruxsat yo‘q.", 401);
    const { data: reviews, error } = await database().from("reviews")
      .select("id, order_id, name, rating, comment, hidden, created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return json({ success: true, reviews });
  } catch (error) {
    return serverError("admin reviews", error);
  }
}

export async function PATCH(request) {
  try {
    if (!(await currentUser())?.isAdmin) return failure("Ruxsat yo‘q.", 401);
    const body = await readBody(request);
    if (!body || !uuid(body.id) || typeof body.hidden !== "boolean") return failure("Sharh yoki holat yaroqsiz.");
    const { data, error } = await database().from("reviews")
      .update({ hidden: body.hidden }).eq("id", body.id).select("id, hidden").maybeSingle();
    if (error) throw error;
    if (!data) return failure("Sharh topilmadi.", 404);
    return json({ success: true, data });
  } catch (error) {
    return serverError("admin review visibility", error);
  }
}

export async function DELETE(request) {
  try {
    if (!(await currentUser())?.isAdmin) return failure("Ruxsat yo‘q.", 401);
    const body = await readBody(request);
    if (!body || !uuid(body.id)) return failure("Sharh yaroqsiz.");
    const { data, error } = await database().from("reviews")
      .delete().eq("id", body.id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return failure("Sharh topilmadi.", 404);
    return json({ success: true });
  } catch (error) {
    return serverError("admin review deletion", error);
  }
}
