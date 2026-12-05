"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { areas, categories, donations } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, EmptyState } from "@/components/ui";

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [area, setArea] = useState("All");
  const list = useMemo(
    () =>
      donations.filter((d) => {
        const q = query.toLowerCase();
        const text = `${d.name} ${d.donor}`.toLowerCase().includes(q);
        return (
          d.status === "Available" &&
          text &&
          (category === "All" || d.category === category) &&
          (area === "All" || d.area === area)
        );
      }),
    [query, category, area],
  );

  return (
    <div>
      <PageHead kicker="Food discovery" title="Claim what your kitchen can still use." text="Cards show distance, deadline, and the donor before you open the full note." />
      <div className="grid gap-3 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={area} onChange={(e) => setArea(e.target.value)} className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm">
          <option>All</option>
          {areas.map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>
      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No available donations match" body="Try another neighbourhood. Pending and claimed food lives under Tracking." />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((d) => (
            <article key={d.id} className="card-hover overflow-hidden rounded-[2rem] border border-line bg-cream">
              <img src={d.image} alt="" className="h-44 w-full object-cover" />
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">{d.category}</p>
                  <Badge>{d.status}</Badge>
                </div>
                <h3 className="mt-2 font-display text-3xl leading-none">{d.name}</h3>
                <p className="mt-2 text-sm text-ink-soft">{d.donor}</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div><dt className="text-xs text-ink-soft">Quantity</dt><dd>{d.quantity}</dd></div>
                  <div><dt className="text-xs text-ink-soft">Distance</dt><dd>{d.distanceKm} km</dd></div>
                  <div><dt className="text-xs text-ink-soft">Deadline</dt><dd>{d.deadlineLabel}</dd></div>
                  <div><dt className="text-xs text-ink-soft">Holding</dt><dd>{d.temperature}</dd></div>
                </dl>
                <div className="mt-4 flex gap-2">
                  <Link href={`/ngo/donations/${d.id}`} className="rounded-full border border-line px-4 py-2 text-sm">View details</Link>
                  <Link href={`/ngo/donations/${d.id}`} className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream">Claim food</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
