import { currentUser } from "@/lib/adminAuth";
import { failure, json, readBody, serverError } from "@/lib/api";
import { database, databaseConfigured } from "@/lib/supabase";

export async function GET() {
  if (!databaseConfigured()) return json({ isOpenForWork: true });
  try {
    const { data, error } = await database().from("site_settings")
      .select("is_open_for_work").eq("id", 1).maybeSingle();
    if (error) throw error;
    return json({ isOpenForWork: data?.is_open_for_work ?? true });
  } catch (error) {
    return serverError("availability", error);
  }
}

export async function POST(request) {
  try {
    if (!(await currentUser())?.isAdmin) return failure("Ruxsat yo‘q.", 401);
    const body = await readBody(request);
    if (typeof body?.isOpenForWork !== "boolean") return failure("Qiymat yaroqsiz.");
    const { error } = await database().from("site_settings")
      .upsert({ id: 1, is_open_for_work: body.isOpenForWork });
    if (error) throw error;
    return json({ success: true, isOpenForWork: body.isOpenForWork });
  } catch (error) {
    return serverError("update availability", error);
  }
}
