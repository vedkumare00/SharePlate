"use client";

import { DashboardShell } from "@/components/dashboard-shell";
import { RequireAuth } from "@/components/require-auth";
import { useAuth } from "@/context/auth-context";

const nav = [
  { href: "/ngo", label: "Overview", exact: true },
  { href: "/ngo/discover", label: "Discover" },
  { href: "/ngo/tracking", label: "Tracking" },
];

function NgoShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const org = user?.registrationNumber
    ? `Reg. ${user.registrationNumber}${user.address ? ` · ${user.address}` : ""}`
    : user?.email ?? "";

  return (
    <DashboardShell
      role="ngo"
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
    <RequireAuth allowedRoles={["ngo"]}>
      <NgoShell>{children}</NgoShell>
    </RequireAuth>
  );
}
