import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAllMissed } from "@/lib/missed.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/reports")({ component: Reports });

function Reports() {
  const fn = useServerFn(listAllMissed);
  const { data: missed = [] } = useQuery({ queryKey: ["allMissed"], queryFn: () => fn() });

  function exportCsv() {
    const rows = [["date","teacher","reason"], ...(missed as any[]).map((m) => [m.lesson_date, m.profiles?.email || m.teacher_id, m.reason])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "missed-lessons.csv"; a.click();
    URL.revokeObjectURL(url); toast.success("Exported CSV");
  }

  return (
    <AppShell title="Reports">
      <div className="mb-4 flex justify-end">
        <button onClick={exportCsv} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">Export CSV</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-bold">Weekly summary</h3>
          <p className="text-sm text-slate-500">Last 7 days</p>
          <div className="mt-3 text-3xl font-bold">
            {(missed as any[]).filter((m) => new Date(m.lesson_date) > new Date(Date.now() - 7 * 86400_000)).length}
          </div>
          <p className="text-sm text-slate-500">missed lessons</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-bold">Monthly summary</h3>
          <p className="text-sm text-slate-500">Last 30 days</p>
          <div className="mt-3 text-3xl font-bold">
            {(missed as any[]).filter((m) => new Date(m.lesson_date) > new Date(Date.now() - 30 * 86400_000)).length}
          </div>
          <p className="text-sm text-slate-500">missed lessons</p>
        </div>
      </div>
    </AppShell>
  );
}