import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard, CalendarDays, Bell, BarChart3, Trophy, Brain, FileText,
  UserCog, Settings, LogOut, Menu, Search, HelpCircle, Users, School, Clock,
  ClipboardList, User,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMyRole } from "@/hooks/useMyRole";
import { useQueryClient } from "@tanstack/react-query";

type NavItem = { to: string; icon: typeof Bell; label: string; admin?: boolean };

const TEACHER_NAV: NavItem[] = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/timetable", icon: CalendarDays, label: "Timetable" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/missed-lessons", icon: ClipboardList, label: "Missed Lessons" },
  { to: "/lesson-history", icon: Clock, label: "Lesson History" },
  { to: "/profile", icon: User, label: "Profile" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

const ADMIN_NAV: NavItem[] = [
  { to: "/admin", icon: LayoutDashboard, label: "Admin Home", admin: true },
  { to: "/admin/teachers", icon: Users, label: "Teachers", admin: true },
  { to: "/admin/school", icon: School, label: "School", admin: true },
  { to: "/admin/timetable-manager", icon: CalendarDays, label: "Timetable", admin: true },
  { to: "/admin/statistics", icon: BarChart3, label: "Statistics", admin: true },
  { to: "/admin/reports", icon: FileText, label: "Reports", admin: true },
  { to: "/admin/ai-insights", icon: Brain, label: "AI Insights", admin: true },
];

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data: role } = useMyRole();
  const isAdmin = !!role?.isAdmin;
  const inAdmin = loc.pathname.startsWith("/admin");

  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  const items = inAdmin ? ADMIN_NAV : TEACHER_NAV;
  const accent = inAdmin
    ? "from-amber-500 to-rose-500"
    : "from-indigo-500 to-blue-500";
  const sideBg = inAdmin
    ? "bg-slate-950 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800";

  return (
    <div className={`min-h-screen ${inAdmin ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"}`}>
      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed z-40 h-screen w-64 flex-col gap-1 border-r p-4 transition-transform ${sideBg} ${open ? "translate-x-0" : "-translate-x-full"} md:sticky md:top-0 md:flex md:translate-x-0`}>
        <div className="mb-4 flex items-center gap-2 px-2">
          <div className={`grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br ${accent} text-white shadow-md`}>
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <div className="text-base font-bold">ClassPulse</div>
            <div className={`text-[10px] uppercase tracking-wider ${inAdmin ? "text-amber-400" : "text-slate-500"}`}>{inAdmin ? "Admin Console" : "Teacher"}</div>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
          {items.map((item) => {
            const Icon = item.icon;
            const active = loc.pathname === item.to || (item.to !== "/dashboard" && loc.pathname.startsWith(item.to));
            return (
              <Link key={item.to} to={item.to} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? `bg-gradient-to-r ${accent} text-white shadow`
                    : inAdmin
                      ? "text-slate-300 hover:bg-slate-800"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}>
                <Icon className="h-4 w-4" /> {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link to={inAdmin ? "/dashboard" : "/admin"} onClick={() => setOpen(false)}
              className={`mt-2 flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-semibold ${inAdmin ? "border-amber-500/40 text-amber-300 hover:bg-amber-500/10" : "border-indigo-300 text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950"}`}>
              {inAdmin ? "← Teacher view" : "Admin console →"}
            </Link>
          )}
          <button onClick={logout} className={`mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${inAdmin ? "text-slate-300 hover:bg-slate-800" : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </nav>
      </aside>

      <div className="md:ml-0 md:pl-0">
        <div className="md:ml-0">
          <header className={`sticky top-0 z-20 flex items-center gap-3 border-b px-4 py-3 backdrop-blur ${inAdmin ? "border-slate-800 bg-slate-900/80" : "border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-900/80"}`}>
            <button className={`rounded-lg p-2 md:hidden ${inAdmin ? "hover:bg-slate-800" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`} onClick={() => setOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-base font-semibold">
                {title}
                {inAdmin && <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">Admin</span>}
              </div>
              <div className={`text-xs ${inAdmin ? "text-slate-400" : "text-slate-500"}`}>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
            </div>
            <div className={`hidden items-center gap-2 rounded-lg px-3 py-2 text-sm md:flex ${inAdmin ? "bg-slate-800 text-slate-400" : "bg-slate-100 text-slate-500 dark:bg-slate-800"}`}>
              <Search className="h-4 w-4" /> <span>Search…</span>
            </div>
            <button className={`rounded-lg p-2 ${inAdmin ? "hover:bg-slate-800" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}><HelpCircle className="h-5 w-5" /></button>
          </header>
          <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}