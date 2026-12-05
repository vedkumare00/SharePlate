"use client";

import { useState } from "react";
import Link from "next/link";
import { donations, type DonationStatus } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui";

const tabs: Array<DonationStatus | "All"> = ["All", "Available", "Pending", "Claimed", "Completed", "Expired"];

export default function ManageDonations() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const rows = donations.filter((d) => tab === "All" || d.status === tab);
  return (
    <div>
      <PageHead
        kicker="Donation management"
        title="Every tray, with its status."
        text="Active, requested, claimed, completed, and expired listings for the properties you manage in this demo."
        action={<Link href="/restaurant/donations/new" className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream">Add new donation</Link>}
      />
      <div className="flex gap-2 overflow-auto scrollbar-thin pb-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${tab === t ? "bg-pine text-cream" : "bg-cream border border-line"}`}>
            {t === "Available" ? "Active" : t}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3 md:hidden">
        {rows.map((d) => (
          <Link key={d.id} href={`/restaurant/donations/${d.id}`} className="block rounded-3xl border border-line bg-cream p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">{d.name}</p>
              <Badge>{d.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-ink-soft">{d.quantity} · {d.deadlineLabel}</p>
          </Link>
        ))}
      </div>
      <div className="mt-4 hidden overflow-hidden rounded-[2rem] border border-line bg-cream md:block">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">Donation</th>
              <th className="px-3 py-3 font-medium">Donor</th>
              <th className="px-3 py-3 font-medium">Quantity</th>
              <th className="px-3 py-3 font-medium">Window</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="border-t border-line">
                <td className="px-5 py-3 font-medium">{d.name}</td>
                <td className="px-3 py-3">{d.donor}</td>
                <td className="px-3 py-3">{d.quantity}</td>
                <td className="px-3 py-3">{d.deadlineLabel}</td>
                <td className="px-3 py-3"><Badge>{d.status}</Badge></td>
                <td className="px-5 py-3">
                  <Link href={`/restaurant/donations/${d.id}`} className="underline">Details</Link>
                  <Link href={`/restaurant/donations/${d.id}/edit`} className="ml-3 underline">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
