"use client";

import { useEffect } from "react";

export function Button({
  children,
  href,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
  disabled,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "pine" | "danger";
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
}) {
  const styles = {
    primary: "bg-persimmon text-cream hover:bg-persimmon-deep",
    secondary: "bg-cream text-ink border border-line hover:border-ink/30",
    ghost: "bg-transparent text-ink hover:bg-ink/5",
    pine: "bg-pine text-cream hover:bg-pine-mid",
    danger: "bg-cream text-danger border border-danger/30 hover:bg-danger/5",
  }[variant];
  const cls = `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition active:scale-[0.98] disabled:opacity-50 ${styles} ${className}`;
  if (href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

const badgeTone: Record<string, string> = {
  Available: "bg-mist text-pine-mid",
  Pending: "bg-saffron/20 text-[#8a5b10]",
  Claimed: "bg-pine text-cream",
  Completed: "bg-ink text-cream",
  Collected: "bg-ink text-cream",
  Cancelled: "bg-[#f4d6d2] text-danger",
  Expired: "bg-[#f4d6d2] text-danger",
  Declined: "bg-[#f4d6d2] text-danger",
  Verified: "bg-mist text-pine-mid",
  Active: "bg-mist text-pine-mid",
  Open: "bg-[#f4d6d2] text-danger",
  Reviewing: "bg-saffron/20 text-[#8a5b10]",
  Resolved: "bg-ink/5 text-ink-soft",
  Assigned: "bg-saffron/20 text-[#8a5b10]",
  Accepted: "bg-mist text-pine-mid",
  "Picked Up": "bg-pine text-cream",
  Delivered: "bg-ink text-cream",
  Restaurant: "bg-paper-deep text-ink",
  NGO: "bg-mist text-pine",
  Volunteer: "bg-[#f8e7d2] text-[#8a5b10]",
  Admin: "bg-ink text-cream",
};

export function Badge({ children }: { children: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${badgeTone[children] ?? "bg-paper-deep text-ink"}`}>
      {children}
    </span>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-sm font-medium">
        {label}
        {hint && <span className="text-xs font-normal text-ink-soft">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export const fieldClass =
  "w-full rounded-2xl border border-line bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink-soft/70";

export function Modal({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button aria-label="Close dialog" className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="pop relative z-10 w-full max-w-md rounded-3xl bg-cream p-6 shadow-lift">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl leading-none">{title}</h3>
          <button onClick={onClose} className="rounded-full px-2 py-1 text-sm text-ink-soft hover:bg-paper">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <div className="pop fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-pine px-4 py-3 text-sm text-cream shadow-lift">
      {message}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-cream px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-paper-deep text-lg">◌</div>
      <h3 className="font-display text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-line bg-cream">
          <div className="h-40 animate-pulse bg-paper-deep" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-paper-deep" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-paper-deep" />
            <div className="h-3 w-full animate-pulse rounded bg-paper-deep" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="rounded-3xl border border-line bg-cream p-5">
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-4xl leading-none">{value}</p>
      <p className="mt-3 text-xs text-ink-soft">{hint}</p>
    </article>
  );
}
