import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/register")({ component: Register });

function Register() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [full_name, setName] = useState("");
  const [department, setDept] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: window.location.origin, data: { full_name, department } },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created — signing you in");
    nav({ to: "/dashboard", replace: true });
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-bold">Create teacher account</h1>
        <p className="mt-1 text-sm text-slate-500">Join ClassPulse in seconds</p>
        <div className="mt-6 space-y-3">
          <label className="block text-sm"><div className="mb-1 font-medium">Full name</div>
            <input required value={full_name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
          <label className="block text-sm"><div className="mb-1 font-medium">Department</div>
            <input value={department} onChange={(e) => setDept(e.target.value)} placeholder="Mathematics" className="w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
          <label className="block text-sm"><div className="mb-1 font-medium">Email</div>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
          <label className="block text-sm"><div className="mb-1 font-medium">Password</div>
            <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
        </div>
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 py-2.5 font-semibold text-white disabled:opacity-60">
          {loading ? "Creating…" : "Create account"}
        </button>
        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account? <Link to="/auth" className="font-semibold text-indigo-600">Sign in</Link>
        </p>
      </form>
    </div>
  );
}