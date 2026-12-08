"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { Button, Field, fieldClass } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { ApiError, apiFetch, getDashboardPath, type AuthResponse } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading, loginWithToken } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isLoading, user, router]);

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
      const data = await apiFetch<AuthResponse>("/api/auth/login", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!data?.token || !data?.user) {
        setSubmitError("Login failed. Invalid server response.");
        return;
      }

      loginWithToken(data.token, data.user);
      router.push(getDashboardPath(data.user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message || "Login failed. Please verify your credentials.");
      } else {
        setSubmitError("Unable to reach the server. Make sure the backend is running and try again.");
      }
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
      <p className="mt-6 text-sm text-ink-soft">
        New to SharePlate? <Link href="/register" className="font-medium text-ink underline">Create an account</Link>
      </p>
    </AuthFrame>
  );
}
