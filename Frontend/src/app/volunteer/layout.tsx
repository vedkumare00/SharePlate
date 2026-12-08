"use client";

import { DashboardShell } from "@/components/dashboard-shell";
import { RequireAuth } from "@/components/require-auth";
import { useAuth } from "@/context/auth-context";

const nav = [
  { href: "/volunteer", label: "Today", exact: true },
  { href: "/volunteer/available", label: "Available" },
  { href: "/volunteer/history", label: "History" },
];

function VolunteerShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const org = user?.neighborhood
    ? `${user.neighborhood}${user.travelMode ? ` · ${user.travelMode}` : ""}`
    : user?.email ?? "";

  return (
    <DashboardShell
      role="volunteer"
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
    <RequireAuth allowedRoles={["volunteer"]}>
      <VolunteerShell>{children}</VolunteerShell>
    </RequireAuth>
  );
}
