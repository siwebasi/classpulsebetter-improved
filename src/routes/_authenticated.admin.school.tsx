import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getSchool, updateSchool } from "@/lib/school.functions";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/school")({ component: SchoolPage });

function SchoolPage() {
  const qc = useQueryClient();
  const get = useServerFn(getSchool);
  const upd = useServerFn(updateSchool);
  const { data: school } = useQuery({ queryKey: ["school"], queryFn: () => get() });
  const [name, setName] = useState("");
  const [address, setAddr] = useState("");
  const [administrator, setAdmin] = useState("");
  useEffect(() => { if (school) { setName(school.name || ""); setAddr(school.address || ""); setAdmin(school.administrator || ""); } }, [school]);
  const m = useMutation({
    mutationFn: () => upd({ data: { id: school!.id, name, address, administrator } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["school"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });
  if (!school) return <AppShell title="School"><p>Loading…</p></AppShell>;
  return (
    <AppShell title="School Information">
      <form className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
        <label className="block text-sm"><div className="mb-1 font-medium">Name</div>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
        <label className="mt-3 block text-sm"><div className="mb-1 font-medium">Address</div>
          <input value={address} onChange={(e) => setAddr(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
        <label className="mt-3 block text-sm"><div className="mb-1 font-medium">Administrator</div>
          <input value={administrator} onChange={(e) => setAdmin(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
        <button disabled={m.isPending} className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white">Save</button>
      </form>
    </AppShell>
  );
}