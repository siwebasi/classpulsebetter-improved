import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const getSchool = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("school_info").select("*").limit(1).maybeSingle();
    return data;
  });

export const updateSchool = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    id: z.string().uuid(),
    name: z.string().min(1).max(200),
    address: z.string().max(300).nullable().optional(),
    administrator: z.string().max(200).nullable().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const { data: r, error } = await context.supabase.from("school_info").update({
      name: data.name, address: data.address, administrator: data.administrator, updated_at: new Date().toISOString(),
    }).eq("id", data.id).select("*").single();
    if (error) throw new Error(error.message);
    return r;
  });