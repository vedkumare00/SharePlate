"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "./logo";
import { useAuth } from "@/context/auth-context";
import { getDashboardPath } from "@/lib/api";

const links = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/food", label: "Available food" },
  { href: "/about", label: "About" },
  { href: "/design-system", label: "Design system" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm text-ink-soft md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {!isLoading && isAuthenticated && user ? (
            <>
              <Link href={getDashboardPath(user.role)} className="rounded-full bg-pine px-4 py-2 text-sm text-cream hover:bg-pine-mid">
                Open workspace
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-full px-4 py-2 text-sm hover:bg-ink/5"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-2 text-sm hover:bg-ink/5">
                Log in
              </Link>
              <Link href="/register" className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream hover:bg-persimmon-deep">
                Donate surplus food
              </Link>
            </>
          )}
        </div>
        <button
          className="rounded-full border border-line px-3 py-1.5 text-sm md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <div className="pop border-t border-line bg-cream px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            {!isLoading && isAuthenticated && user ? (
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  className="rounded-full bg-pine px-4 py-2 text-center text-cream"
                  onClick={() => setOpen(false)}
                >
                  Open workspace
                </Link>
                <button
                  type="button"
                  className="rounded-full border border-line px-4 py-2 text-center"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>Log in</Link>
                <Link href="/register" className="rounded-full bg-persimmon px-4 py-2 text-center text-cream" onClick={() => setOpen(false)}>
                  Donate surplus food
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-pine text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo tone="light" />
          <p className="mt-4 text-sm text-cream/75">
            Surplus food, claimed and collected while it is still good to eat. Based in Bengaluru.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-cream/50">Product</p>
          <ul className="mt-3 space-y-2 text-sm text-cream/85">
            <li><Link href="/food">Available food</Link></li>
            <li><Link href="/how-it-works">How it works</Link></li>
            <li><Link href="/restaurant">Restaurant dashboard</Link></li>
            <li><Link href="/ngo">NGO dashboard</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-cream/50">Workspaces</p>
          <ul className="mt-3 space-y-2 text-sm text-cream/85">
            <li><Link href="/volunteer">Volunteer</Link></li>
            <li><Link href="/admin">Admin</Link></li>
            <li><Link href="/register">Create an account</Link></li>
            <li><Link href="/login">Log in</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-cream/50">Studio</p>
          <p className="mt-3 text-sm text-cream/85">
            SharePlate Foods Pvt. Ltd.<br />
            2nd floor, 48 Richmond Road<br />
            Bengaluru 560025<br />
            hello@shareplate.example
          </p>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-cream/55 sm:flex-row sm:justify-between sm:px-6">
          <span>© 2026 SharePlate. A design prototype for food redistribution.</span>
          <span>Meals move. Waste doesn’t have to.</span>
        </div>
      </div>
    </footer>
  );
}
