import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { getMyRole, claimAdmin } from "@/lib/roles.functions";
import { toast } from "sonner";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/admin-auth")({ component: AdminAuth });

function AdminAuth() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminSecret, setSecret] = useState("classpulse-admin");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [needClaim, setNeedClaim] = useState(false);
  const getRole = useServerFn(getMyRole);
  const claim = useServerFn(claimAdmin);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const r = await getRole();
        if (r.isAdmin) nav({ to: "/admin", replace: true });
        else setNeedClaim(true);
      }
    });
  }, [nav, getRole]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: fullName } },
        });
        if (error) throw error;
        // If email confirmation is required, session may be null — try sign-in
        const s = await supabase.auth.getSession();
        if (!s.data.session) {
          const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
          if (e2) throw new Error("Account created. Check email to confirm, then sign in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      const r = await getRole();
      if (r.isAdmin) return nav({ to: "/admin", replace: true });
      setNeedClaim(true);
      const res = await claim({ data: { secret: adminSecret || "classpulse-admin" } });
      if (!res.ok) throw new Error("Invalid admin secret");
      toast.success("Admin access granted");
      nav({ to: "/admin", replace: true });
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-900 to-indigo-900 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 text-slate-100 shadow-2xl">
        <div className="mb-6 flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-500"><Shield className="h-5 w-5" /></div>
          <div className="text-xl font-bold">ClassPulse Admin</div>
        </div>
        <h1 className="text-2xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-400">Restricted access · {mode === "signup" ? "create admin account" : "sign in as admin"}</p>
        <div className="mt-6 space-y-3">
          {mode === "signup" && (
            <label className="block text-sm"><div className="mb-1 font-medium">Full name</div>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-indigo-500" /></label>
          )}
          <label className="block text-sm"><div className="mb-1 font-medium">Email</div>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-indigo-500" /></label>
          <label className="block text-sm"><div className="mb-1 font-medium">Password</div>
            <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-indigo-500" /></label>
          <label className="block text-sm"><div className="mb-1 font-medium">Admin secret {needClaim && <span className="text-amber-400">(required)</span>}</div>
            <input value={adminSecret} onChange={(e) => setSecret(e.target.value)} placeholder="classpulse-admin" className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-indigo-500" /></label>
          <p className="text-xs text-slate-500">First admin is free (bootstrap). After that, use the shared secret <code className="text-indigo-300">classpulse-admin</code>.</p>
        </div>
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-indigo-500 py-2.5 font-semibold hover:bg-indigo-400 disabled:opacity-60">
          {loading ? "Verifying…" : mode === "signup" ? "Create admin & claim" : "Sign in as admin"}
        </button>
        <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")} className="mt-2 w-full rounded-lg border border-slate-700 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800">
          {mode === "signup" ? "Have an account? Sign in" : "New admin? Create account"}
        </button>
        <p className="mt-4 text-center text-sm text-slate-400">
          Teacher? <Link to="/auth" className="font-semibold text-indigo-400">Sign in here</Link>
        </p>
      </form>
    </div>
  );
}