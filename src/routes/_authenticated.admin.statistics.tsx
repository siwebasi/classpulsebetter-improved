import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAllMissed } from "@/lib/missed.functions";
import { listTeachers } from "@/lib/teachers.functions";

export const Route = createFileRoute("/_authenticated/admin/statistics")({ component: Statistics });

function Statistics() {
  const missedFn = useServerFn(listAllMissed);
  const teachersFn = useServerFn(listTeachers);
  const { data: missed = [] } = useQuery({ queryKey: ["allMissed"], queryFn: () => missedFn() });
  const { data: teachers = [] } = useQuery({ queryKey: ["allTeachers"], queryFn: () => teachersFn() });

  const totalTeachers = (teachers as any[]).length;
  const totalMissed = (missed as any[]).length;
  const attendance = totalTeachers ? Math.max(0, Math.round(100 - (totalMissed / Math.max(1, totalTeachers)) * 5)) : 100;

  return (
    <AppShell title="School Statistics">
      <div className="grid gap-4 md:grid-cols-3">
        <Card label="Total teachers" value={String(totalTeachers)} />
        <Card label="Missed lessons" value={String(totalMissed)} />
        <Card label="Attendance rate" value={`${attendance}%`} />
      </div>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-lg font-bold">Recent missed lessons</h3>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500"><tr><th className="py-2">Date</th><th>Teacher</th><th>Reason</th></tr></thead>
          <tbody>
            {(missed as any[]).slice(0, 20).map((m) => (
              <tr key={m.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-2">{m.lesson_date}</td>
                <td>{m.profiles?.full_name || m.profiles?.email || m.teacher_id}</td>
                <td>{m.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-3xl font-bold">{value}</div>
    </div>
  );
}