import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export type UserSettings = {
  notif_10min: boolean;
  notif_5min: boolean;
  fullscreen_alarm: boolean;
  email_digest: boolean;
  dark_mode: boolean;
  language: string;
  timezone: string;
};

export const getMySettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!data) {
      const { data: created } = await context.supabase
        .from("user_settings")
        .insert({ user_id: context.userId })
        .select("*")
        .single();
      return created as UserSettings;
    }
    return data as UserSettings;
  });

const settingsSchema = z.object({
  notif_10min: z.boolean().optional(),
  notif_5min: z.boolean().optional(),
  fullscreen_alarm: z.boolean().optional(),
  email_digest: z.boolean().optional(),
  dark_mode: z.boolean().optional(),
  language: z.string().optional(),
  timezone: z.string().optional(),
});

export const updateMySettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => settingsSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: updated, error } = await context.supabase
      .from("user_settings")
      .upsert({ user_id: context.userId, ...data }, { onConflict: "user_id" })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return updated as UserSettings;
  });

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .maybeSingle();
    return data;
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    full_name: z.string().max(200).optional(),
    department: z.string().max(100).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: updated, error } = await context.supabase
      .from("profiles")
      .update(data)
      .eq("id", context.userId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return updated;
  });