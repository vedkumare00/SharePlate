"use client";

import { DashboardShell } from "@/components/dashboard-shell";

const nav = [
  { href: "/ngo", label: "Overview", exact: true },
  { href: "/ngo/discover", label: "Discover" },
  { href: "/ngo/tracking", label: "Tracking" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="ngo" org="Open Kitchen Trust" user="Fatima Noor" nav={nav}>
      {children}
    </DashboardShell>
  );
}
