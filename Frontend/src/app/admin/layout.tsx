"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { useAuth } from "@/context/auth-context";
import { getDashboardPath } from "@/lib/api";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  void children;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <div className="w-full max-w-md rounded-[2rem] border border-line bg-cream p-8">
        <div className="flex justify-center">
          <Logo />
        </div>
        <p className="mt-6 text-xs uppercase tracking-[0.16em] text-ink-soft">Restricted</p>
        <h1 className="mt-2 font-display text-3xl leading-none">Admin workspace is locked.</h1>
        <p className="mt-3 text-sm text-ink-soft">
          Admin accounts are not enabled in the current release.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="rounded-full border border-line px-4 py-2 text-sm hover:border-pine">
            Back home
          </Link>
          {!isLoading && user ? (
            <Link
              href={getDashboardPath(user.role)}
              className="rounded-full bg-pine px-4 py-2 text-sm text-cream hover:bg-pine-mid"
            >
              Open workspace
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream hover:bg-persimmon-deep"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
