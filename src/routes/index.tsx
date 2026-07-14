import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Waves, Bell, CalendarDays, BarChart3, Shield } from "lucide-react";

export const Route = createFileRoute("/")({ component: Landing });

function Landing() {
  const nav = useNavigate();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav({ to: "/dashboard", replace: true });
      else setChecked(true);
    });
  }, [nav]);

  if (!checked) return <div className="grid min-h-screen place-items-center text-slate-500">Loading…</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow"><Waves className="h-4 w-4" /></div>
          <span className="text-lg font-bold text-slate-900">ClassPulse</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link to="/auth" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white">Sign in</Link>
          <Link to="/register" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Get started</Link>
        </nav>
      </header>
      <section className="mx-auto max-w-4xl px-6 py-16 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 md:text-6xl">
          Real-time lesson pulse for modern schools.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          ClassPulse tracks attendance, notifies teachers before class, and gives administrators AI-powered insights across the whole school.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/register" className="rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-95">Create teacher account</Link>
          <Link to="/admin-auth" className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">Admin sign in</Link>
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-6 pb-16 md:grid-cols-4">
        {[
          { i: Bell, t: "Smart alarms", d: "10-min and 5-min class reminders" },
          { i: CalendarDays, t: "School timetable", d: "Managed by admins, live for teachers" },
          { i: BarChart3, t: "Statistics", d: "Attendance, punctuality, trends" },
          { i: Shield, t: "RBAC secure", d: "Admin & teacher roles enforced" },
        ].map(({ i: Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Icon className="h-6 w-6 text-indigo-500" />
            <div className="mt-3 font-semibold text-slate-900">{t}</div>
            <div className="mt-1 text-sm text-slate-600">{d}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
