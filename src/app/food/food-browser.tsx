"use client";

import { useMemo, useState } from "react";
import { areas, categories, donations } from "@/lib/data";
import { DonationCard } from "@/components/donation-card";
import { EmptyState } from "@/components/ui";
import { NeighborhoodMap } from "@/components/map";

export function FoodBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [area, setArea] = useState("All");
  const [distance, setDistance] = useState("12");
  const [status, setStatus] = useState("Available");
  const [view, setView] = useState<"list" | "map">("list");

  const results = useMemo(() => {
    return donations.filter((d) => {
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || `${d.name} ${d.donor} ${d.area} ${d.category}`.toLowerCase().includes(q);
      const matchesCategory = category === "All" || d.category === category;
      const matchesArea = area === "All" || d.area === area;
      const matchesDistance = d.distanceKm <= Number(distance);
      const matchesStatus = status === "Any" || d.status === status;
      return matchesQuery && matchesCategory && matchesArea && matchesDistance && matchesStatus;
    });
  }, [query, category, area, distance, status]);

  return (
    <div>
      <div className="rounded-[2rem] border border-line bg-cream p-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search food, kitchen, or neighbourhood"
          className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm"
        />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm">
            <option>All</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={area} onChange={(e) => setArea(e.target.value)} className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm">
            <option>All</option>
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select>
          <label className="rounded-2xl border border-line bg-paper px-3 py-2 text-sm">
            <span className="text-xs text-ink-soft">Within {distance} km</span>
            <input type="range" min={1} max={12} value={distance} onChange={(e) => setDistance(e.target.value)} className="mt-1 w-full accent-pine" />
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm">
            {["Available", "Pending", "Claimed", "Completed", "Expired", "Any"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm text-ink-soft">{results.length} listings</p>
          <div className="rounded-full bg-paper p-1 text-sm">
            {(["list", "map"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-full px-4 py-1.5 capitalize ${view === v ? "bg-pine text-cream" : ""}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Nothing in this window"
            body="Widen the distance, clear the neighbourhood, or switch availability. Kitchens publish through the evening."
            action={
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                  setArea("All");
                  setDistance("12");
                  setStatus("Any");
                }}
                className="rounded-full bg-pine px-4 py-2 text-sm text-cream"
              >
                Reset filters
              </button>
            }
          />
        </div>
      ) : view === "map" ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <NeighborhoodMap donations={results} />
          <div className="max-h-[640px] space-y-3 overflow-auto scrollbar-thin pr-1">
            {results.map((d) => (
              <a key={d.id} href={`/food/${d.id}`} className="flex gap-3 rounded-3xl border border-line bg-cream p-3">
                <img src={d.image} alt="" className="h-20 w-20 rounded-2xl object-cover" />
                <div>
                  <p className="font-medium">{d.name}</p>
                  <p className="text-sm text-ink-soft">{d.donor} · {d.distanceKm} km</p>
                  <p className="text-sm">{d.quantity} · {d.deadlineLabel}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((d) => (
            <DonationCard key={d.id} donation={d} href={`/food/${d.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
