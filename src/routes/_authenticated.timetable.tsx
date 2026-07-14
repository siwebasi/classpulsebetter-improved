import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPeriods } from "@/lib/timetable.functions";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const Route = createFileRoute("/_authenticated/timetable")({ component: TimetablePage });

function TimetablePage() {
  const fn = useServerFn(listPeriods);
  const { data: periods = [] } = useQuery({ queryKey: ["periods"], queryFn: () => fn() });

  return (
    <AppShell title="School Timetable">
      <div className="grid gap-4 md:grid-cols-7">
        {DAYS.map((d, idx) => {
          const dayPeriods = (periods as any[]).filter((p) => p.day_of_week === idx).sort((a, b) => a.start_time.localeCompare(b.start_time));
          return (
            <div key={d} className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 text-sm font-bold">{d}</div>
              {dayPeriods.length === 0 && <div className="text-xs text-slate-400">No periods</div>}
              <ul className="space-y-1.5">
                {dayPeriods.map((p) => (
                  <li key={p.id} className={`rounded-lg p-2 text-xs ${
                    p.status === "cancelled" ? "bg-rose-50 text-rose-700" :
                    p.kind === "break" || p.kind === "lunch" ? "bg-amber-50 text-amber-700" :
                    "bg-indigo-50 text-indigo-700"
                  }`}>
                    <div className="font-semibold">{p.label}</div>
                    <div>{p.start_time.slice(0, 5)}–{p.end_time.slice(0, 5)}</div>
                    {p.room && <div className="text-[10px]">{p.room}</div>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}