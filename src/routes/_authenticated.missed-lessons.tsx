import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyMissed, reportMissed } from "@/lib/missed.functions";
import { listPeriods } from "@/lib/timetable.functions";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/missed-lessons")({ component: Missed });

function Missed() {
  const qc = useQueryClient();
  const list = useServerFn(listMyMissed);
  const periods = useServerFn(listPeriods);
  const report = useServerFn(reportMissed);
  const { data: rows = [] } = useQuery({ queryKey: ["myMissed"], queryFn: () => list() });
  const { data: allP = [] } = useQuery({ queryKey: ["periods"], queryFn: () => periods() });

  const [period, setPeriod] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");

  const m = useMutation({
    mutationFn: (input: any) => report({ data: input }),
    onSuccess: () => { toast.success("Reported"); qc.invalidateQueries({ queryKey: ["myMissed"] }); setReason(""); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <AppShell title="Missed Lessons">
      <div className="grid gap-4 md:grid-cols-2">
        <form className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" onSubmit={(e) => { e.preventDefault(); m.mutate({ period_id: period || null, lesson_date: date, reason }); }}>
          <h3 className="mb-3 text-lg font-bold">Report a missed lesson</h3>
          <label className="block text-sm"><div className="mb-1 font-medium">Lesson</div>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
              <option value="">— optional —</option>
              {(allP as any[]).filter((p) => p.kind === "lesson").map((p) => (
                <option key={p.id} value={p.id}>Day {p.day_of_week} · {p.start_time} · {p.label}</option>
              ))}
            </select></label>
          <label className="mt-3 block text-sm"><div className="mb-1 font-medium">Date</div>
            <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
          <label className="mt-3 block text-sm"><div className="mb-1 font-medium">Reason</div>
            <textarea required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
          <button disabled={m.isPending} className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white">Submit</button>
        </form>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-lg font-bold">Your history</h3>
          <ul className="space-y-2">
            {(rows as any[]).map((r) => (
              <li key={r.id} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
                <div className="font-semibold">{r.lesson_date}</div>
                <div className="text-slate-500">{r.reason}</div>
              </li>
            ))}
            {(rows as any[]).length === 0 && <p className="text-sm text-slate-500">No records.</p>}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}