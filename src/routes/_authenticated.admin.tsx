import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getMyRole } from "@/lib/roles.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const r = await getMyRole();
    if (!r.isAdmin) throw redirect({ to: "/dashboard" });
  },
  component: () => <Outlet />,
});