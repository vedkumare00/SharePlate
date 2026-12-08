"use client";

import { DashboardShell } from "@/components/dashboard-shell";
import { RequireAuth } from "@/components/require-auth";
import { useAuth } from "@/context/auth-context";

const nav = [
  { href: "/restaurant", label: "Overview", exact: true },
  { href: "/restaurant/donations", label: "Donations" },
  { href: "/restaurant/donations/new", label: "Add donation" },
];

function RestaurantShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const org = user?.businessType
    ? `${user.businessType}${user.address ? ` · ${user.address}` : ""}`
    : user?.email ?? "";

  return (
    <DashboardShell
      role="restaurant"
      org={org}
      user={user?.name ?? ""}
      nav={nav}
      onLogout={() => logout()}
    >
      {children}
    </DashboardShell>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth allowedRoles={["restaurant"]}>
      <RestaurantShell>{children}</RestaurantShell>
    </RequireAuth>
  );
}
