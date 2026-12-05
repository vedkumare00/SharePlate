"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { Button, Field, fieldClass } from "@/components/ui";

const demos = [
  { label: "Restaurant", email: "meera@thegrove.example", href: "/restaurant" },
  { label: "NGO", email: "fatima@openkitchen.example", href: "/ngo" },
  { label: "Volunteer", email: "kabir@shareplate.example", href: "/volunteer" },
  { label: "Admin", email: "admin@shareplate.example", href: "/admin" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    const demo = demos.find((d) => d.email === email.toLowerCase());
    if (email.toLowerCase().includes("ngo") || email.toLowerCase().includes("kitchen")) router.push("/ngo");
    else if (email.toLowerCase().includes("volunteer") || email.toLowerCase().includes("kabir")) router.push("/volunteer");
    else if (email.toLowerCase().includes("admin")) router.push("/admin");
    else if (demo) router.push(demo.href);
    else router.push("/restaurant");
  }

  return (
    <AuthFrame title="Welcome back." text="Log in to the workspace that matches your role. This prototype routes you from the email you enter.">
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
        <Button type="submit" className="w-full">Log in</Button>
      </form>
      <div className="mt-8">
        <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">Open a demo workspace</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demos.map((d) => (
            <button
              key={d.label}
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
