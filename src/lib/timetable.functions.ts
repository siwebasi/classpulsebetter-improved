import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const listPeriods = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("timetable_periods")
      .select("*")
      .order("day_of_week")
      .order("start_time");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const periodInput = z.object({
  id: z.string().uuid().optional(),
  day_of_week: z.number().int().min(0).max(6),
  kind: z.enum(["lesson", "break", "lunch"]),
  label: z.string().min(1).max(120),
  subject: z.string().max(120).nullable().optional(),
  room: z.string().max(60).nullable().optional(),
  start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  teacher_id: z.string().uuid().nullable().optional(),
  status: z.enum(["scheduled", "cancelled", "rescheduled"]).optional(),
  note: z.string().max(500).nullable().optional(),
});

async function requireAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden: admin only");
}

export const upsertPeriod = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => periodInput.parse(d))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    if (data.id) {
      const { data: r, error } = await context.supabase
        .from("timetable_periods").update(data).eq("id", data.id).select("*").single();
      if (error) throw new Error(error.message);
      return r;
    }
    const { data: r, error } = await context.supabase
      .from("timetable_periods").insert(data).select("*").single();
    if (error) throw new Error(error.message);
    return r;
  });

export const deletePeriod = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { error } = await context.supabase.from("timetable_periods").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });