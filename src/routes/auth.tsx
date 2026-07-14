import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Waves } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({ component: SignIn });

function SignIn() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav({ to: "/dashboard", replace: true });
    });
  }, [nav]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    nav({ to: "/dashboard", replace: true });
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 text-white"><Waves className="h-5 w-5" /></div>
          <div className="text-xl font-bold">ClassPulse</div>
        </div>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to your teacher account</p>
        <div className="mt-6 space-y-3">
          <label className="block text-sm">
            <div className="mb-1 font-medium">Email</div>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500" />
          </label>
          <label className="block text-sm">
            <div className="mb-1 font-medium">Password</div>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500" />
          </label>
        </div>
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 py-2.5 font-semibold text-white disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="mt-4 text-center text-sm text-slate-600">
          No account? <Link to="/register" className="font-semibold text-indigo-600">Create one</Link>
        </p>
        <p className="mt-2 text-center text-xs text-slate-500">
          Admin? <Link to="/admin-auth" className="font-semibold text-indigo-600">Sign in here</Link>
        </p>
      </form>
    </div>
  );
}