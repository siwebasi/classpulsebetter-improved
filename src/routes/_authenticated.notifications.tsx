import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useSettings } from "@/components/SettingsProvider";
import { Bell } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/notifications")({ component: NotificationsPage });

function NotificationsPage() {
  const { settings } = useSettings();
  async function testPerm() {
    if (!("Notification" in window)) return toast.error("Notifications not supported");
    const p = await Notification.requestPermission();
    if (p === "granted") { new Notification("ClassPulse", { body: "Notifications are on!" }); toast.success("Notifications enabled"); }
    else toast.error("Permission denied");
  }
  return (
    <AppShell title="Notifications">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <Bell className="h-6 w-6 text-indigo-500" />
          <div>
            <h2 className="text-lg font-bold">Reminder settings</h2>
            <p className="text-sm text-slate-500">Configure notifications in the Settings page.</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          <li>10-minute reminders: <b>{settings.notif_10min ? "On" : "Off"}</b></li>
          <li>5-minute urgent reminders: <b>{settings.notif_5min ? "On" : "Off"}</b></li>
          <li>Fullscreen alarm: <b>{settings.fullscreen_alarm ? "On" : "Off"}</b></li>
          <li>Email digest: <b>{settings.email_digest ? "On" : "Off"}</b></li>
        </ul>
        <button onClick={testPerm} className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">
          Test browser notification
        </button>
      </div>
    </AppShell>
  );
}