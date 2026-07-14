import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const listMyMissed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("missed_lessons").select("*").eq("teacher_id", context.userId)
      .order("lesson_date", { ascending: false });
    return data ?? [];
  });

export const listAllMissed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const { data: rows } = await context.supabase
      .from("missed_lessons").select("*")
      .order("lesson_date", { ascending: false });
    const ids = Array.from(new Set((rows ?? []).map((r: any) => r.teacher_id)));
    const { data: profs } = ids.length
      ? await context.supabase.from("profiles").select("id, full_name, email").in("id", ids)
      : { data: [] as any[] };
    const byId = new Map((profs ?? []).map((p: any) => [p.id, p]));
    return (rows ?? []).map((r: any) => ({ ...r, profiles: byId.get(r.teacher_id) ?? null }));
  });

export const reportMissed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    period_id: z.string().uuid().nullable().optional(),
    lesson_date: z.string(),
    reason: z.string().min(1).max(500),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("missed_lessons").insert({
      teacher_id: context.userId, ...data,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });