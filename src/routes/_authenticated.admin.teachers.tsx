import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listTeachers } from "@/lib/teachers.functions";
import { assignRole } from "@/lib/roles.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/teachers")({ component: TeachersPage });

function TeachersPage() {
  const qc = useQueryClient();
  const fn = useServerFn(listTeachers);
  const assign = useServerFn(assignRole);
  const { data: rows = [] } = useQuery({ queryKey: ["allTeachers"], queryFn: () => fn() });
  const m = useMutation({
    mutationFn: (v: any) => assign({ data: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["allTeachers"] }); toast.success("Roles updated"); },
    onError: (e: any) => toast.error(e.message),
  });
  return (
    <AppShell title="Teachers & Roles">
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-800 dark:bg-slate-800">
            <tr><th className="p-3">Name</th><th>Email</th><th>Department</th><th>Roles</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {(rows as any[]).map((t) => {
              const hasAdmin = t.roles.includes("admin");
              return (
                <tr key={t.id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{t.full_name || "—"}</td>
                  <td className="p-3 text-slate-500">{t.email}</td>
                  <td className="p-3">{t.department || "—"}</td>
                  <td className="p-3">
                    {t.roles.map((r: string) => <span key={r} className="mr-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">{r}</span>)}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => m.mutate({ userId: t.id, role: "admin", action: hasAdmin ? "remove" : "add" })}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                      {hasAdmin ? "Revoke admin" : "Make admin"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}