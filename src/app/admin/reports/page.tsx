"use client";

import { useState } from "react";
import { reports } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Modal } from "@/components/ui";

export default function ReportsPage() {
  const [selected, setSelected] = useState<(typeof reports)[number] | null>(null);
  const [status, setStatus] = useState("All");
  const rows = reports.filter((r) => status === "All" || r.status === status);
  return (
    <div>
      <PageHead kicker="Complaints and reports" title="Notes from the handover." text="Temperature, no-shows, and access problems. Resolving one keeps the pilot trustworthy." />
      <div className="mb-4 flex gap-2">
        {["All", "Open", "Reviewing", "Resolved"].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`rounded-full px-4 py-2 text-sm ${status === s ? "bg-ink text-cream" : "border border-line bg-cream"}`}>{s}</button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-[2rem] border border-line bg-cream">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-3 py-3 font-medium">From</th>
              <th className="px-3 py-3 font-medium">About</th>
              <th className="px-3 py-3 font-medium">When</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="cursor-pointer border-t border-line hover:bg-paper" onClick={() => setSelected(r)}>
                <td className="px-5 py-3 font-medium">{r.id}</td>
                <td className="px-3 py-3">{r.from}</td>
                <td className="px-3 py-3">{r.about}</td>
                <td className="px-3 py-3">{r.when}</td>
                <td className="px-5 py-3"><Badge>{r.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!selected} title={selected?.id ?? ""} onClose={() => setSelected(null)}>
        {selected && (
          <div className="text-sm">
            <p><span className="text-ink-soft">From </span>{selected.from}</p>
            <p className="mt-2">{selected.about}. Logged {selected.when}.</p>
            <p className="mt-3 text-ink-soft">
              Ask the donor for the temperature log and the volunteer for the arrival time. Mark resolved once both notes are attached.
            </p>
            <button onClick={() => setSelected(null)} className="mt-4 rounded-full bg-pine px-4 py-2 text-cream">Close panel</button>
          </div>
        )}
      </Modal>
    </div>
  );
}
