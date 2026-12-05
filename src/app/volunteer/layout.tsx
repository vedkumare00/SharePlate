"use client";

import { DashboardShell } from "@/components/dashboard-shell";

const nav = [
  { href: "/volunteer", label: "Today", exact: true },
  { href: "/volunteer/available", label: "Available" },
  { href: "/volunteer/history", label: "History" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="volunteer" org="Indiranagar collectors" user="Kabir Menon" nav={nav}>
      {children}
    </DashboardShell>
  );
}
