import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Users, CalendarDays, BarChart3, Brain, FileText, School } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({ component: AdminHome });

const CARDS = [
  { to: "/admin/teachers", icon: Users, title: "Teachers", desc: "Manage users, roles" },
  { to: "/admin/timetable-manager", icon: CalendarDays, title: "Timetable Manager", desc: "Create/edit periods" },
  { to: "/admin/school", icon: School, title: "School Info", desc: "Update school details" },
  { to: "/admin/statistics", icon: BarChart3, title: "Statistics", desc: "Attendance analytics" },
  { to: "/admin/reports", icon: FileText, title: "Reports", desc: "Weekly & monthly" },
  { to: "/admin/ai-insights", icon: Brain, title: "AI Insights", desc: "Pattern detection" },
];

function AdminHome() {
  return (
    <AppShell title="Admin Console">
      <div className="grid gap-4 md:grid-cols-3">
        {CARDS.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.to} to={c.to} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 inline-flex rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 p-2 text-white"><Icon className="h-5 w-5" /></div>
              <div className="font-bold">{c.title}</div>
              <div className="text-sm text-slate-500">{c.desc}</div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}