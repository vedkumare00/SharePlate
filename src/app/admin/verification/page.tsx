"use client";

import { useState } from "react";
import { verifications } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Toast } from "@/components/ui";

export default function VerificationPage() {
  const [kind, setKind] = useState<"All" | "NGO" | "Restaurant">("All");
  const [rows, setRows] = useState(verifications.map((v) => ({ ...v, decision: "Pending" })));
  const [toast, setToast] = useState<string | null>(null);
  const visible = rows.filter((r) => kind === "All" || r.kind === kind);

  return (
    <div>
      <PageHead kicker="Trust" title="Verification requests" text="NGOs and food businesses stay off the live map until operations approves them." />
      <div className="mb-4 flex gap-2">
        {(["All", "NGO", "Restaurant"] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)} className={`rounded-full px-4 py-2 text-sm ${kind === k ? "bg-pine text-cream" : "border border-line bg-cream"}`}>
            {k === "Restaurant" ? "Restaurants" : k === "NGO" ? "NGOs" : "All"}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {visible.map((row) => (
          <article key={row.org} className="rounded-[2rem] border border-line bg-cream p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-3xl leading-none">{row.org}</h2>
              <Badge>{row.kind}</Badge>
              <Badge>{row.decision}</Badge>
            </div>
            <p className="mt-2 text-sm text-ink-soft">Submitted {row.submitted} · {row.contact}</p>
            <p className="mt-2 max-w-2xl text-sm">{row.note}</p>
            {row.decision === "Pending" && (
              <div className="mt-4 flex gap-2">
                <button
                  className="rounded-full bg-pine px-4 py-2 text-sm text-cream"
                  onClick={() => {
                    setRows((list) => list.map((r) => (r.org === row.org ? { ...r, decision: "Verified" } : r)));
                    setToast(`${row.org} is verified and can use the live workspace.`);
                  }}
                >
                  Approve
                </button>
                <button
                  className="rounded-full border border-danger/30 px-4 py-2 text-sm text-danger"
                  onClick={() => {
                    setRows((list) => list.map((r) => (r.org === row.org ? { ...r, decision: "Declined" } : r)));
                    setToast(`${row.org} was declined. They will see a note to resubmit documents.`);
                  }}
                >
                  Decline
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
