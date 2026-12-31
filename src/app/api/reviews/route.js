import { after } from "next/server";
import { currentUser } from "@/lib/adminAuth";
import { failure, field, json, readBody, rowId, serverError } from "@/lib/api";
import { database, databaseConfigured } from "@/lib/supabase";
import { notifyReview } from "@/lib/telegram";

export async function GET() {
  if (!databaseConfigured()) return json({ reviews: [] });
  try {
    const { data, error } = await database().from("reviews")
      .select("id, name, rating, comment, created_at")
      .eq("hidden", false)
      .order("created_at", { ascending: false })
      .limit(24);
    if (error) throw error;
    return json({ reviews: data });
  } catch (error) {
    return serverError("public reviews", error);
  }
}

export async function POST(request) {
  try {
    const user = await currentUser();
    if (!user) return failure("Sharh qoldirish uchun hisobingizga kiring.", 401);
    const body = await readBody(request);
    if (!body) return failure("So‘rov yaroqsiz.");
    const review = { name: user.name || "Mijoz", rating: body.rating, comment: field(body.comment) };
    if (!rowId(body.orderId) || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 || review.comment.length > 1000) {
      return failure("1–5 yulduz tanlang. Izoh 1000 belgidan oshmasin.");
    }
    const { data, error } = await database().rpc("publish_portfolio_review", {
      p_account_id: user.id,
      p_order_id: String(body.orderId),
      p_name: review.name,
      p_rating: review.rating,
      p_comment: review.comment,
    });
    if (error) throw error;
    if (!data) return failure("Ushbu buyurtmaga sharh qoldirib bo‘lmaydi.", 409);
    after(async () => { await notifyReview(review); });
    return json({ success: true }, 201);
  } catch (error) {
    return serverError("create review", error);
  }
}
