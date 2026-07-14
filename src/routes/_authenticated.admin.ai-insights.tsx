import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAllMissed } from "@/lib/missed.functions";
import { Brain, TrendingUp, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/ai-insights")({ component: AIInsights });

function AIInsights() {
  const fn = useServerFn(listAllMissed);
  const { data: missed = [] } = useQuery({ queryKey: ["allMissed"], queryFn: () => fn() });
  const rows = missed as any[];

  const byTeacher = new Map<string, number>();
  rows.forEach((m) => byTeacher.set(m.teacher_id, (byTeacher.get(m.teacher_id) ?? 0) + 1));
  const worst = [...byTeacher.entries()].sort((a, b) => b[1] - a[1])[0];
  const worstProfile = rows.find((m) => m.teacher_id === worst?.[0])?.profiles;

  const byDay = new Map<number, number>();
  rows.forEach((m) => { const d = new Date(m.lesson_date).getDay(); byDay.set(d, (byDay.get(d) ?? 0) + 1); });
  const peakDay = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0];
  const dayName = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][peakDay?.[0] ?? 0];

  const insights = [
    { icon: Brain, text: worst ? `${worstProfile?.full_name || worstProfile?.email || "A teacher"} has the most missed lessons (${worst[1]}).` : "Not enough data yet." },
    { icon: TrendingUp, text: peakDay ? `Missed lessons peak on ${dayName}s (${peakDay[1]}).` : "Track more data to reveal patterns." },
    { icon: AlertTriangle, text: `Total incidents recorded: ${rows.length}.` },
  ];

  return (
    <AppShell title="AI Insights">
      <div className="grid gap-4">
        {insights.map((i, idx) => {
          const Icon = i.icon;
          return (
            <div key={idx} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 p-2 text-white"><Icon className="h-5 w-5" /></div>
              <p className="text-sm">{i.text}</p>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}