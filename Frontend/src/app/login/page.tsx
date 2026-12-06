"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { Button, Field, fieldClass } from "@/components/ui";
import { API_BASE_URL } from "@/lib/api";

const demos = [
  { label: "Restaurant", email: "meera@thegrove.example", href: "/restaurant" },
  { label: "NGO", email: "fatima@openkitchen.example", href: "/ngo" },
  { label: "Volunteer", email: "kabir@shareplate.example", href: "/volunteer" },
  { label: "Admin", email: "admin@shareplate.example", href: "/admin" },
];

const roleRoutes: Record<string, string> = {
  restaurant: "/restaurant",
  ngo: "/ngo",
  volunteer: "/volunteer",
  admin: "/admin",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          typeof data?.message === "string" && data.message
            ? data.message
            : "Login failed. Please verify your credentials.";
        setSubmitError(message);
        return;
      }

      if (data?.token && typeof window !== "undefined") {
        localStorage.setItem("shareplate_token", data.token);
        if (data.user) {
          localStorage.setItem("shareplate_user", JSON.stringify(data.user));
        }
      }

      const targetRoute = roleRoutes[data?.user?.role] || "/";
      router.push(targetRoute);
    } catch {
      setSubmitError("Unable to reach the server. Make sure the backend is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthFrame title="Welcome back." text="Log in to the workspace that matches your role.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email}>
          <input className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@kitchen.example" />
        </Field>
        <Field label="Password" error={errors.password}>
          <input type="password" className={fieldClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-ink-soft underline">Forgot password</Link>
        </div>
        {submitError && (
          <p role="alert" className="text-xs text-danger">
            {submitError}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Log in"}
        </Button>
      </form>
      <div className="mt-8">
        <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">Open a demo workspace</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demos.map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => {
                setEmail(d.email);
                setPassword("shareplate");
              }}
              className="rounded-2xl border border-line bg-cream px-3 py-3 text-left text-sm hover:border-pine"
            >
              <span className="block font-medium">{d.label}</span>
              <span className="text-xs text-ink-soft">{d.email}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm text-ink-soft">
        New to SharePlate? <Link href="/register" className="font-medium text-ink underline">Create an account</Link>
      </p>
    </AuthFrame>
  );
}
