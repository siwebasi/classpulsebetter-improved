import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useSettings } from "@/components/SettingsProvider";

export const Route = createFileRoute("/_authenticated/settings")({ component: SettingsPage });

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <span className="text-sm font-medium">{label}</span>
      <button onClick={() => onChange(!on)} className={`h-6 w-11 rounded-full transition-colors ${on ? "bg-indigo-500" : "bg-slate-300"} relative`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

function SettingsPage() {
  const { settings, update } = useSettings();
  return (
    <AppShell title="Settings">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-lg font-bold">Notifications</h3>
          <div className="space-y-2">
            <Toggle on={settings.notif_10min} onChange={(v) => update({ notif_10min: v })} label="10-minute reminders" />
            <Toggle on={settings.notif_5min} onChange={(v) => update({ notif_5min: v })} label="5-minute urgent reminders" />
            <Toggle on={settings.fullscreen_alarm} onChange={(v) => update({ fullscreen_alarm: v })} label="Fullscreen lesson alarm" />
            <Toggle on={settings.email_digest} onChange={(v) => update({ email_digest: v })} label="Email digest" />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-lg font-bold">Appearance & Language</h3>
          <div className="space-y-3">
            <Toggle on={settings.dark_mode} onChange={(v) => update({ dark_mode: v })} label="Dark mode" />
            <label className="block text-sm"><div className="mb-1 font-medium">Language</div>
              <select value={settings.language} onChange={(e) => update({ language: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                <option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="sw">Kiswahili</option>
              </select></label>
            <label className="block text-sm"><div className="mb-1 font-medium">Timezone</div>
              <select value={settings.timezone} onChange={(e) => update({ timezone: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                <option value="UTC">UTC</option><option value="Africa/Lagos">GMT+1 (WAT)</option><option value="Africa/Nairobi">GMT+3 (EAT)</option>
              </select></label>
          </div>
        </div>
      </div>
    </AppShell>
  );
}