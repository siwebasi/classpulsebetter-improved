import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPeriods } from "@/lib/timetable.functions";
import { getMyProfile } from "@/lib/settings.functions";
import { listMyMissed } from "@/lib/missed.functions";
import { Calendar, Clock, TrendingUp, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({ component: Dashboard });

function Dashboard() {
  const list = useServerFn(listPeriods);
  const prof = useServerFn(getMyProfile);
  const miss = useServerFn(listMyMissed);
  const { data: periods = [] } = useQuery({ queryKey: ["periods"], queryFn: () => list() });
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: () => prof() });
  const { data: missed = [] } = useQuery({ queryKey: ["myMissed"], queryFn: () => miss() });

  const today = new Date().getDay();
  const todays = (periods as any[]).filter((p) => p.day_of_week === today && p.kind === "lesson");
  const now = new Date();
  const upcoming = todays.find((p) => {
    const [h, m] = String(p.start_time).split(":").map(Number);
    return new Date().setHours(h, m, 0, 0) > now.getTime();
  });

  return (
    <AppShell title={`Welcome, ${profile?.full_name || "teacher"}`}>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard icon={Calendar} label="Today's lessons" value={String(todays.length)} tone="indigo" />
        <StatCard icon={Clock} label="Next lesson" value={upcoming ? `${upcoming.start_time} · ${upcoming.label}` : "None today"} tone="blue" />
        <StatCard icon={AlertTriangle} label="Missed (all-time)" value={String((missed as any[]).length)} tone="rose" />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold">Today's schedule</h3>
            <Link to="/timetable" className="text-sm text-indigo-600">View all</Link>
          </div>
          {todays.length === 0 && <p className="text-sm text-slate-500">No lessons today. Enjoy!</p>}
          <ul className="space-y-2">
            {todays.map((p: any) => (
              <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div>
                  <div className="font-semibold">{p.label}</div>
                  <div className="text-xs text-slate-500">{p.start_time}–{p.end_time} · {p.room || "—"}</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${p.status === "cancelled" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>{p.status}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-lg font-bold flex items-center gap-2"><TrendingUp className="h-5 w-5 text-emerald-500" />Recent missed lessons</h3>
          {(missed as any[]).slice(0, 5).map((m) => (
            <div key={m.id} className="border-b border-slate-100 py-2 text-sm last:border-0 dark:border-slate-800">
              <div className="font-medium">{m.lesson_date}</div>
              <div className="text-slate-500">{m.reason}</div>
            </div>
          ))}
          {(missed as any[]).length === 0 && <p className="text-sm text-slate-500">No missed lessons reported.</p>}
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string; tone: string }) {
  const tones: Record<string, string> = {
    indigo: "from-indigo-500 to-blue-500",
    blue: "from-blue-500 to-cyan-500",
    rose: "from-rose-500 to-pink-500",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className={`mb-3 inline-flex rounded-lg bg-gradient-to-br ${tones[tone]} p-2 text-white`}><Icon className="h-5 w-5" /></div>
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold">{value}</div>
    </div>
  );
}