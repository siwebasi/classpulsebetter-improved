import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listPeriods, upsertPeriod, deletePeriod } from "@/lib/timetable.functions";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export const Route = createFileRoute("/_authenticated/admin/timetable-manager")({ component: TimetableManager });

function TimetableManager() {
  const qc = useQueryClient();
  const list = useServerFn(listPeriods);
  const upsert = useServerFn(upsertPeriod);
  const del = useServerFn(deletePeriod);
  const { data: rows = [] } = useQuery({ queryKey: ["periods"], queryFn: () => list() });

  const [form, setForm] = useState<any>({
    day_of_week: 1, kind: "lesson", label: "", subject: "", room: "", start_time: "08:00", end_time: "08:45", status: "scheduled",
  });

  const save = useMutation({
    mutationFn: (v: any) => upsert({ data: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["periods"] }); toast.success("Saved"); setForm({ ...form, label: "" }); },
    onError: (e: any) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["periods"] }); toast.success("Deleted"); },
  });

  return (
    <AppShell title="Timetable Manager">
      <form className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-7 dark:border-slate-800 dark:bg-slate-900"
        onSubmit={(e) => { e.preventDefault(); save.mutate(form); }}>
        <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: Number(e.target.value) })} className="rounded-lg border border-slate-300 px-2 py-2 dark:border-slate-700 dark:bg-slate-800">
          {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
        </select>
        <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-2 dark:border-slate-700 dark:bg-slate-800">
          <option value="lesson">Lesson</option><option value="break">Break</option><option value="lunch">Lunch</option>
        </select>
        <input required placeholder="Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <input placeholder="Room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <button disabled={save.isPending} className="flex items-center justify-center gap-1 rounded-lg bg-indigo-500 px-3 py-2 font-semibold text-white"><Plus className="h-4 w-4" /> Add</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left dark:bg-slate-800"><tr><th className="p-3">Day</th><th>Time</th><th>Kind</th><th>Label</th><th>Room</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {(rows as any[]).map((r) => (
              <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
                <td className="p-3">{DAYS[r.day_of_week]}</td>
                <td>{r.start_time.slice(0,5)}–{r.end_time.slice(0,5)}</td>
                <td>{r.kind}</td>
                <td className="font-medium">{r.label}</td>
                <td>{r.room || "—"}</td>
                <td>
                  <select value={r.status} onChange={(e) => save.mutate({ ...r, status: e.target.value })} className="rounded border border-slate-300 px-1 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                    <option value="scheduled">scheduled</option><option value="cancelled">cancelled</option><option value="rescheduled">rescheduled</option>
                  </select>
                </td>
                <td><button onClick={() => remove.mutate(r.id)} className="rounded p-1 hover:bg-rose-100"><Trash2 className="h-4 w-4 text-rose-500" /></button></td>
              </tr>
            ))}
            {(rows as any[]).length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No periods yet</td></tr>}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}