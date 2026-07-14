import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPeriods } from "@/lib/timetable.functions";

export const Route = createFileRoute("/_authenticated/lesson-history")({ component: History });

function History() {
  const fn = useServerFn(listPeriods);
  const { data: periods = [] } = useQuery({ queryKey: ["periods"], queryFn: () => fn() });
  const lessons = (periods as any[]).filter((p) => p.kind === "lesson");
  return (
    <AppShell title="Lesson History">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr><th className="py-2">Day</th><th>Time</th><th>Subject</th><th>Room</th><th>Status</th></tr>
          </thead>
          <tbody>
            {lessons.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-2">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][p.day_of_week]}</td>
                <td>{p.start_time.slice(0,5)}–{p.end_time.slice(0,5)}</td>
                <td>{p.label}</td>
                <td>{p.room || "—"}</td>
                <td>{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}