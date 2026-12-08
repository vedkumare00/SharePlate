"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./logo";
import { useAuth } from "@/context/auth-context";
import { notifications } from "@/lib/data";

export type NavItem = { href: string; label: string; exact?: boolean };

export function DashboardShell({
  role,
  org,
  user,
  nav,
  onLogout,
  children,
}: {
  role: "restaurant" | "ngo" | "volunteer" | "admin";
  org: string;
  user: string;
  nav: NavItem[];
  onLogout?: () => void;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(false);
  const [profile, setProfile] = useState(false);
  const items = notifications[role];

  const active = (item: NavItem) => {
    const matches = item.exact ? path === item.href : path === item.href || path.startsWith(item.href + "/");
    if (!matches) return false;
    const longer = nav.some(
      (other) =>
        other.href !== item.href &&
        other.href.length > item.href.length &&
        (path === other.href || path.startsWith(other.href + "/")),
    );
    return !longer;
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Logo tone="light" />
        <p className="mt-4 text-xs uppercase tracking-[0.16em] text-cream/45">{role}</p>
        <p className="mt-1 text-sm text-cream">{org}</p>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`block rounded-2xl px-3 py-2.5 text-sm ${active(item) ? "bg-cream/12 text-cream" : "text-cream/70 hover:bg-cream/8 hover:text-cream"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="px-5 py-5 text-xs text-cream/50">Bengaluru pilot · Dec 2026</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden bg-pine md:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button className="absolute inset-0 bg-ink/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="pop relative h-full w-72 bg-pine">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur md:px-8">
          <button className="rounded-full border border-line px-3 py-1.5 text-sm md:hidden" onClick={() => setOpen(true)}>
            Menu
          </button>
          <p className="hidden text-sm text-ink-soft md:block">Saturday, 5 December 2026</p>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => {
                  setNotes((v) => !v);
                  setProfile(false);
                }}
                className="rounded-full border border-line bg-cream px-3 py-1.5 text-sm"
              >
                Alerts
                <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-persimmon px-1 text-[11px] text-cream">
                  {items.length}
                </span>
              </button>
              {notes && (
                <div className="pop absolute right-0 mt-2 w-80 rounded-3xl border border-line bg-cream p-3 shadow-lift">
                  <p className="px-2 pb-2 text-xs uppercase tracking-[0.14em] text-ink-soft">Notifications</p>
                  {items.map((n) => (
                    <div key={n.title} className="rounded-2xl px-2 py-2 hover:bg-paper">
                      <div className="flex justify-between gap-3">
                        <p className="text-sm font-medium">{n.title}</p>
                        <span className="text-xs text-ink-soft">{n.time}</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">{n.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="relative">
              <button
                onClick={() => {
                  setProfile((v) => !v);
                  setNotes(false);
                }}
                className="flex items-center gap-2 rounded-full border border-line bg-cream py-1 pl-1 pr-3 text-sm"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pine text-xs text-cream">
                  {user.slice(0, 1).toUpperCase() || "?"}
                </span>
                <span className="hidden sm:inline">{user}</span>
              </button>
              {profile && (
                <div className="pop absolute right-0 mt-2 w-56 rounded-3xl border border-line bg-cream p-2 shadow-lift">
                  <p className="px-3 py-2 text-sm font-medium">{user}</p>
                  <p className="px-3 pb-2 text-xs text-ink-soft">{org}</p>
                  <Link href="/" className="block rounded-2xl px-3 py-2 text-sm hover:bg-paper">Public site</Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfile(false);
                      (onLogout ?? logout)();
                    }}
                    className="block w-full rounded-2xl px-3 py-2 text-left text-sm text-danger hover:bg-paper"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHead({
  kicker,
  title,
  text,
  action,
}: {
  kicker?: string;
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker && <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">{kicker}</p>}
        <h1 className="font-display text-4xl leading-none sm:text-5xl">{title}</h1>
        {text && <p className="mt-2 max-w-xl text-sm text-ink-soft">{text}</p>}
      </div>
      {action}
    </div>
  );
}
