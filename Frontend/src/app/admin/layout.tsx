"use client";

import { DashboardShell } from "@/components/dashboard-shell";

const nav = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/verification", label: "Verification" },
  { href: "/admin/donations", label: "Donations" },
  { href: "/admin/reports", label: "Reports" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="admin" org="SharePlate operations" user="Asha Reddy" nav={nav}>
      {children}
    </DashboardShell>
  );
}
