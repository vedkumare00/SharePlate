"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AuthFrame } from "@/components/auth-frame";
import { Button, Field, fieldClass } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { ApiError, apiFetch, getDashboardPath, type AuthResponse } from "@/lib/api";

const copy = {
  restaurant: {
    title: "Register your kitchen.",
    text: "Tell us where surplus will be handed over. An admin reviews food businesses before listings go live.",
    fields: [
      ["business", "Business name", "The Grove Hotel"],
      ["type", "Business type", "Hotel"],
      ["contact", "Kitchen contact", "Meera Krishnan"],
      ["phone", "Phone", "98000 11223"],
      ["address", "Pickup address", "1 Residency Road, MG Road"],
    ],
    next: "/restaurant",
  },
  ngo: {
    title: "Register your organisation.",
    text: "Verification usually takes one working day. You can browse listings while the review is open.",
    fields: [
      ["org", "Organisation name", "Open Kitchen Trust"],
      ["reg", "Registration number", "KAR/NGO/20411"],
      ["contact", "Coordinator", "Fatima Noor"],
      ["phone", "Phone", "98450 22018"],
      ["address", "Receiving address", "Infantry Road, Shivajinagar"],
      ["serves", "Who you serve", "Night meals for 120 people"],
    ],
    next: "/ngo",
  },
  volunteer: {
    title: "Join as a collector.",
    text: "We match you with pickups near the neighbourhoods you can actually cover.",
    fields: [
      ["name", "Full name", "Kabir Menon"],
      ["phone", "Phone", "99001 44556"],
      ["area", "Home neighbourhood", "Indiranagar"],
      ["transport", "How you travel", "Scooter"],
    ],
    next: "/volunteer",
  },
} as const;

type RoleKey = keyof typeof copy;

function buildRegistrationPayload(
  role: RoleKey,
  values: Record<string, string>,
  email: string,
  password: string,
) {
  if (role === "restaurant") {
    return {
      role: "restaurant",
      name: values.business ?? "",
      businessType: values.type ?? "",
      contactPerson: values.contact ?? "",
      phone: values.phone ?? "",
      address: values.address ?? "",
      email,
      password,
    };
  }

  if (role === "ngo") {
    return {
      role: "ngo",
      name: values.org ?? "",
      registrationNumber: values.reg ?? "",
      contactPerson: values.contact ?? "",
      phone: values.phone ?? "",
      address: values.address ?? "",
      whoYouServe: values.serves ?? "",
      email,
      password,
    };
  }

  return {
    role: "volunteer",
    name: values.name ?? "",
    phone: values.phone ?? "",
    neighborhood: values.area ?? "",
    travelMode: values.transport ?? "",
    email,
    password,
  };
}

export default function RoleRegisterPage() {
  const params = useParams<{ role: string }>();
  const router = useRouter();
  const { user, isLoading, loginWithToken } = useAuth();
  const role = params.role as RoleKey;
  const config = copy[role];
  const [values, setValues] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isLoading, user, router]);

  if (!config) {
    return (
      <AuthFrame title="Choose a role first." text="Restaurant, NGO, or volunteer.">
        <Link href="/register" className="underline">Back to role selection</Link>
      </AuthFrame>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    const next: Record<string, string> = {};
    config.fields.forEach(([key, label]) => {
      if (!values[key]?.trim()) next[key] = `${label} is required.`;
    });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    try {
      const payload = buildRegistrationPayload(role, values, email.trim(), password);
      const data = await apiFetch<AuthResponse>("/api/auth/register", {
        method: "POST",
        auth: false,
        body: JSON.stringify(payload),
      });

      if (!data?.token || !data?.user) {
        setSubmitError("Registration failed. Invalid server response.");
        return;
      }

      loginWithToken(data.token, data.user);
      router.push(getDashboardPath(data.user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        const message = err.message || "Registration failed. Please check your details and try again.";
        if (err.status === 409 || message.toLowerCase().includes("email")) {
          setErrors((prev) => ({ ...prev, email: message }));
        } else if (message.toLowerCase().includes("password")) {
          setErrors((prev) => ({ ...prev, password: message }));
        } else {
          setSubmitError(message);
        }
      } else {
        setSubmitError("Unable to reach the server. Make sure the backend is running and try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthFrame title={config.title} text={config.text}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {config.fields.map(([key, label, placeholder]) => (
          <Field key={key} label={label} error={errors[key]}>
            <input
              className={fieldClass}
              placeholder={placeholder}
              value={values[key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
            />
          </Field>
        ))}
        <Field label="Email" error={errors.email}>
          <input className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@organisation.example" />
        </Field>
        <Field label="Password" error={errors.password}>
          <input type="password" className={fieldClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        </Field>
        {submitError && (
          <p role="alert" className="text-xs text-danger">
            {submitError}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
        <p className="text-center text-sm text-ink-soft">
          <Link href="/register" className="underline">Choose a different role</Link>
        </p>
      </form>
    </AuthFrame>
  );
}
