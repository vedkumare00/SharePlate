"use client";

import { useState } from "react";
import Link from "next/link";
import { donations, type DonationStatus } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui";

export default function AdminDonations() {
  const [status, setStatus] = useState<DonationStatus | "All">("All");
  const rows = donations.filter((d) => status === "All" || d.status === status);
  return (
    <div>
      <PageHead kicker="Donation monitoring" title="Every live and closed listing." text="Operations can open the public record for any donation without entering a kitchen account." />
      <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="mb-4 rounded-2xl border border-line bg-cream px-4 py-3 text-sm">
        {["All", "Available", "Pending", "Claimed", "Completed", "Expired"].map((s) => <option key={s}>{s}</option>)}
      </select>
      <div className="overflow-x-auto rounded-[2rem] border border-line bg-cream">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">Donation</th>
              <th className="px-3 py-3 font-medium">Donor</th>
              <th className="px-3 py-3 font-medium">Claimed by</th>
              <th className="px-3 py-3 font-medium">Area</th>
              <th className="px-3 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="border-t border-line">
                <td className="px-5 py-3">
                  <Link href={`/food/${d.id}`} className="font-medium underline">{d.name}</Link>
                  <p className="text-xs text-ink-soft">{d.quantity}</p>
                </td>
                <td className="px-3 py-3">{d.donor}</td>
                <td className="px-3 py-3">{d.claimedBy ?? "—"}</td>
                <td className="px-3 py-3">{d.area}</td>
                <td className="px-3 py-3"><Badge>{d.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
