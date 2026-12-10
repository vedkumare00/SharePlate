"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Button, EmptyState, SkeletonCards } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import { areas } from "@/lib/data";
import {
  DONATION_CATEGORIES,
  formatDateTime,
  getDisplayParty,
  isDonationExpired,
  type DonationListResponse,
  type DonationRecord,
} from "@/lib/donations";

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [area, setArea] = useState("All");

  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch<DonationListResponse>("/api/donations/available");
      setDonations(response.donations || []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load available donations. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDonations();
  }, [fetchDonations]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations.filter((d) => {
      const restaurant = getDisplayParty(d.restaurant);
      const searchText = `${d.foodName} ${restaurant?.name || ""} ${d.description || ""} ${d.pickupAddress}`
        .toLowerCase();

      const matchesSearch = !q || searchText.includes(q);
      const matchesCategory = category === "All" || d.category === category;
      const matchesArea =
        area === "All" ||
        (d.pickupAddress || "").toLowerCase().includes(area.toLowerCase());

      return (
        d.status === "Available" &&
        !isDonationExpired(d.expiresAt) &&
        matchesSearch &&
        matchesCategory &&
        matchesArea
      );
    });
  }, [donations, query, category, area]);

  return (
    <div>
      <PageHead
        kicker="Food discovery"
        title="Claim what your kitchen can still use."
        text="Browse available surplus food shared by verified restaurants."
      />

      <div className="grid gap-3 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search food, restaurant, or address"
          className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm"
        >
          <option value="All">All Categories</option>
          {DONATION_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm"
        >
          <option value="All">All Areas</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="mt-6">
          <SkeletonCards />
        </div>
      )}

      {!loading && error && (
        <div className="mt-6 rounded-[2rem] border border-danger/30 bg-cream p-6 text-sm text-danger">
          <p>{error}</p>
          <Button variant="secondary" className="mt-4" onClick={fetchDonations}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No available donations match"
            body={
              donations.length === 0
                ? "Restaurants have not published any available food listings yet."
                : "Try adjusting your search keywords, category, or area filter."
            }
            action={
              donations.length > 0 ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    setCategory("All");
                    setArea("All");
                  }}
                >
                  Reset filters
                </Button>
              ) : undefined
            }
          />
        </div>
      )}

      {!loading && !error && list.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((d) => {
            const restaurant = getDisplayParty(d.restaurant);
            return (
              <article
                key={d._id}
                className="card-hover flex flex-col overflow-hidden rounded-[2rem] border border-line bg-cream"
              >
                <img
                  src={d.imageUrl || "/placeholder-food.svg"}
                  alt={d.foodName}
                  className="h-44 w-full object-cover"
                />

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
                      {d.category}
                    </p>
                    <Badge>{d.status}</Badge>
                  </div>

                  <h3 className="mt-2 font-display text-3xl leading-none">
                    {d.foodName}
                  </h3>

                  <p className="mt-2 text-sm text-ink-soft">
                    Donated by: {restaurant?.name || "Restaurant"}
                  </p>

                  {d.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-ink-soft">
                      {d.description}
                    </p>
                  )}

                  <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <dt className="text-xs text-ink-soft">Quantity</dt>
                      <dd>
                        {d.quantity} {d.unit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">Pickup time</dt>
                      <dd>{d.pickupTime}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">Expires</dt>
                      <dd>{formatDateTime(d.expiresAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-soft">Pickup address</dt>
                      <dd>{d.pickupAddress}</dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex gap-2 pt-2">
                    <Link
                      href={`/ngo/donations/${d._id}`}
                      className="rounded-full border border-line px-4 py-2 text-sm"
                    >
                      View details
                    </Link>
                    <Link
                      href={`/ngo/donations/${d._id}`}
                      className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream hover:bg-persimmon-deep"
                    >
                      Claim food
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && !error && (
        <p className="mt-4 text-sm text-ink-soft">
          Showing {list.length} available donation{list.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
