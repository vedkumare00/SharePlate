import Link from "next/link";

export function Mark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="14" fill="#14382c" />
      <circle cx="24" cy="25" r="12" fill="none" stroke="#f4efe6" strokeWidth="2" />
      <path d="M16 26c2.4-6 6-8 8-8s5.6 2 8 8" fill="none" stroke="#e2a23a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="18" r="2.2" fill="#e25b32" />
    </svg>
  );
}

export function Logo({ tone = "dark", href = "/" }: { tone?: "dark" | "light"; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <Mark />
      <span className={`text-[1.15rem] font-semibold tracking-tight ${tone === "light" ? "text-cream" : "text-ink"}`}>
        SharePlate
      </span>
    </Link>
  );
}
