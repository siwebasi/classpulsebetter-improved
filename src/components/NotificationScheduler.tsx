import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPeriods } from "@/lib/timetable.functions";
import { useSettings } from "@/components/SettingsProvider";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

function fireBrowserNotification(title: string, body: string) {
  if (typeof window === "undefined") return;
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body }); } catch {}
  }
  toast(title, { description: body });
}

export function NotificationScheduler() {
  const fn = useServerFn(listPeriods);
  const { settings } = useSettings();
  const qc = useQueryClient();

  const { data: periods } = useQuery({
    queryKey: ["periods"],
    queryFn: () => fn(),
    staleTime: 30_000,
  });

  // Request permission once
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") Notification.requestPermission().catch(() => {});
  }, []);

  // Realtime: notify + refresh on timetable change
  useEffect(() => {
    const ch = supabase.channel("timetable-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "timetable_periods" }, (payload) => {
        qc.invalidateQueries({ queryKey: ["periods"] });
        const row: any = payload.new ?? payload.old;
        if (payload.eventType === "UPDATE" && row?.status === "cancelled") {
          fireBrowserNotification("Lesson cancelled", `${row.label} on day ${row.day_of_week} was cancelled`);
        } else if (payload.eventType === "UPDATE" && row?.status === "rescheduled") {
          fireBrowserNotification("Lesson rescheduled", `${row.label} was rescheduled`);
        } else {
          fireBrowserNotification("Timetable updated", "Your school timetable has changed");
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  // Schedule reminders for today's lessons
  useEffect(() => {
    if (!periods) return;
    const today = new Date().getDay();
    const todays = periods.filter((p: any) => p.day_of_week === today && p.kind === "lesson" && p.status !== "cancelled");
    const timers: number[] = [];
    for (const p of todays) {
      const [h, m] = String(p.start_time).split(":").map(Number);
      const target = new Date(); target.setHours(h, m, 0, 0);
      const now = Date.now();
      const t = target.getTime();
      if (settings.notif_10min) {
        const delta = t - 10 * 60_000 - now;
        if (delta > 0) timers.push(window.setTimeout(() => fireBrowserNotification("Lesson in 10 min", `${p.label}${p.room ? " · " + p.room : ""}`), delta));
      }
      if (settings.notif_5min) {
        const delta = t - 5 * 60_000 - now;
        if (delta > 0) timers.push(window.setTimeout(() => fireBrowserNotification("Lesson in 5 min", `${p.label}${p.room ? " · " + p.room : ""}`), delta));
      }
    }
    return () => { timers.forEach(clearTimeout); };
  }, [periods, settings.notif_10min, settings.notif_5min]);

  // Morning digest on first mount of the day
  useEffect(() => {
    if (!periods) return;
    const today = new Date().getDay();
    const todays = periods.filter((p: any) => p.day_of_week === today && p.kind === "lesson");
    const key = "cp:digest:" + new Date().toDateString();
    if (typeof localStorage !== "undefined" && !localStorage.getItem(key)) {
      localStorage.setItem(key, "1");
      if (todays.length) fireBrowserNotification("Today's schedule", `${todays.length} lessons scheduled`);
    }
  }, [periods]);

  return null;
}