"use client";

import { DashboardShell } from "@/components/dashboard-shell";

const nav = [
  { href: "/restaurant", label: "Overview", exact: true },
  { href: "/restaurant/donations", label: "Donations" },
  { href: "/restaurant/donations/new", label: "Add donation" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="restaurant" org="The Grove Hotel" user="Meera Krishnan" nav={nav}>
      {children}
    </DashboardShell>
  );
}
