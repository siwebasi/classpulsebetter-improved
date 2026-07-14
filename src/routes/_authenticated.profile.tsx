import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile, updateMyProfile } from "@/lib/settings.functions";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({ component: Profile });

function Profile() {
  const qc = useQueryClient();
  const get = useServerFn(getMyProfile);
  const upd = useServerFn(updateMyProfile);
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: () => get() });

  const [full_name, setName] = useState("");
  const [department, setDept] = useState("");
  useEffect(() => { if (profile) { setName(profile.full_name || ""); setDept(profile.department || ""); } }, [profile]);

  const m = useMutation({
    mutationFn: () => upd({ data: { full_name, department } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["profile"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <AppShell title="My Profile">
      <form className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
        <label className="block text-sm"><div className="mb-1 font-medium">Full name</div>
          <input value={full_name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
        <label className="mt-3 block text-sm"><div className="mb-1 font-medium">Department</div>
          <input value={department} onChange={(e) => setDept(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800" /></label>
        <label className="mt-3 block text-sm"><div className="mb-1 font-medium">Email</div>
          <input value={profile?.email || ""} disabled className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800" /></label>
        <button disabled={m.isPending} className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white">Save</button>
      </form>
    </AppShell>
  );
}