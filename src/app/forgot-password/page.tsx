"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame";
import { Button, Field, fieldClass } from "@/components/ui";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <AuthFrame title="Reset your password." text="We will send a reset link to the address on the account. In this prototype the link is shown here, not emailed.">
      {sent ? (
        <div className="rounded-3xl bg-mist p-5 text-sm text-pine">
          If an account exists for {email}, a reset link is ready: <span className="font-medium">shareplate.example/reset/demo-token</span>
          <div className="mt-4">
            <Link href="/login" className="underline">Return to log in</Link>
          </div>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              setError("Enter the email on your SharePlate account.");
              return;
            }
            setError("");
            setSent(true);
          }}
        >
          <Field label="Email" error={error}>
            <input className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@organisation.example" />
          </Field>
          <Button type="submit" className="w-full">Send reset link</Button>
        </form>
      )}
    </AuthFrame>
  );
}
