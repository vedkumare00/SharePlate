"use client";

import { useState } from "react";
import Link from "next/link";
import { donations } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui";

const stages = [
  { id: "pending", label: "Pending claims", match: ["Pending"] },
  { id: "approved", label: "Approved", match: ["Claimed"] },
  { id: "pickup", label: "Pickup scheduling", match: ["Claimed"] },
  { id: "active", label: "Active collections", match: ["Claimed"] },
  { id: "completed", label: "Completed", match: ["Completed"] },
  { id: "history", label: "History", match: ["Completed", "Expired"] },
] as const;

export default function TrackingPage() {
  const [stage, setStage] = useState<(typeof stages)[number]["id"]>("pending");
  const current = stages.find((s) => s.id === stage)!;
  const rows = donations.filter((d) => (current.match as readonly string[]).includes(d.status));

  return (
    <div>
      <PageHead
        kicker="Tracking"
        title="From claim to the kitchen door."
        text="Pending requests, approved donations, scheduled pickups, active collections, and the history you can show a funder."
      />
      <div className="flex gap-2 overflow-auto scrollbar-thin">
        {stages.map((s) => (
          <button key={s.id} onClick={() => setStage(s.id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${stage === s.id ? "bg-pine text-cream" : "border border-line bg-cream"}`}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {rows.map((d) => (
          <article key={d.id + stage} className="grid gap-4 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-[120px_1fr_auto] md:items-center">
            <img src={d.image} alt="" className="h-24 w-full rounded-2xl object-cover md:w-28" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-2xl leading-none">{d.name}</h3>
                <Badge>{d.status}</Badge>
              </div>
              <p className="mt-2 text-sm text-ink-soft">{d.donor} · {d.address}</p>
              <p className="text-sm">Collect by {d.deadline} · {d.quantity}</p>
              {stage === "pickup" && <p className="mt-1 text-sm">Suggested window: today, 6:00–6:40 PM · Volunteer Kabir Menon</p>}
              {stage === "active" && <p className="mt-1 text-sm">Collector is en route from {d.area}.</p>}
            </div>
            <Link href={`/ngo/donations/${d.id}`} className="rounded-full border border-line px-4 py-2 text-center text-sm">Open</Link>
          </article>
        ))}
        {rows.length === 0 && <p className="text-sm text-ink-soft">Nothing in this stage right now.</p>}
      </div>
    </div>
  );
}
