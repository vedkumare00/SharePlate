"use client";

import { useState } from "react";
import { PublicShell } from "@/components/public-shell";
import { AreaChart } from "@/components/charts";
import { DonationCard } from "@/components/donation-card";
import { Badge, Button, EmptyState, Field, Modal, SkeletonCards, StatCard, Toast, fieldClass } from "@/components/ui";
import { donations, monthly } from "@/lib/data";

const swatches = [
  ["Pine", "#14382c"],
  ["Leaf", "#2f7d55"],
  ["Persimmon", "#e25b32"],
  ["Saffron", "#e2a23a"],
  ["Paper", "#f4efe6"],
  ["Ink", "#1c1410"],
];

export default function DesignSystemPage() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [email, setEmail] = useState("");
  const invalid = email.length > 0 && !email.includes("@");

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">Design system</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">One language across the product.</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Colour, type, cards, tables, charts, dialogs, and feedback states used on the public site and every workspace.
        </p>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Colour</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {swatches.map(([name, hex]) => (
              <div key={name} className="overflow-hidden rounded-3xl border border-line">
                <div className="h-20" style={{ background: hex }} />
                <div className="bg-cream px-3 py-2 text-sm">
                  <p className="font-medium">{name}</p>
                  <p className="text-xs text-ink-soft">{hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Type</h2>
          <p className="display mt-3 text-5xl">Fraunces for headlines.</p>
          <p className="mt-2 text-lg text-ink-soft">Outfit for interface text, tables, and forms. Weights stay calm so the food photography can be loud.</p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Actions and status</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="pine">Pine</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Available", "Pending", "Claimed", "Completed", "Expired", "Verified"].map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-3 sm:grid-cols-3">
          <StatCard label="Meals rescued" value="48,260" hint="Pilot total" />
          <StatCard label="Median claim" value="12 min" hint="Last 7 days" />
          <StatCard label="On-time drops" value="97%" hint="Volunteers" />
        </section>

        <section className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-line bg-cream p-5">
            <h2 className="font-display text-3xl">Chart</h2>
            <AreaChart data={monthly} />
          </div>
          <div>
            <h2 className="font-display text-3xl">Donation card</h2>
            <div className="mt-3">
              <DonationCard donation={donations[0]} href={`/food/${donations[0].id}`} />
            </div>
          </div>
        </section>

        <section className="mt-10 max-w-md">
          <h2 className="font-display text-3xl">Form field</h2>
          <div className="mt-4">
            <Field label="Email" error={invalid ? "That address needs an @." : undefined}>
              <input className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@organisation.example" />
            </Field>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Feedback</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => setModal(true)}>Open confirmation</Button>
            <Button variant="pine" onClick={() => setToast("Donation published. NGOs within 5 km can see it.")}>Show success</Button>
            <Button variant="secondary" onClick={() => setShowSkeleton((v) => !v)}>{showSkeleton ? "Hide loading" : "Show loading"}</Button>
          </div>
          <div className="mt-4">
            <EmptyState title="No donations in this filter" body="Reset the distance or wait for the next service to publish." />
          </div>
          {showSkeleton && <div className="mt-4"><SkeletonCards /></div>}
        </section>
      </div>
      <Modal open={modal} title="Cancel this donation?" onClose={() => setModal(false)}>
        <p className="text-sm text-ink-soft">Open Kitchen Trust has not collected it yet. Cancelling withdraws the listing.</p>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => { setModal(false); setToast("Donation cancelled."); }}>Confirm</Button>
          <Button variant="ghost" onClick={() => setModal(false)}>Keep it</Button>
        </div>
      </Modal>
      <Toast message={toast} onDone={() => setToast(null)} />
    </PublicShell>
  );
}
