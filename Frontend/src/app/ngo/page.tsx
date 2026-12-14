"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Button, EmptyState, SkeletonCards, StatCard } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { ApiError, apiFetch } from "@/lib/api";
import {
  formatDateTime,
  getDisplayParty,
  isDonationExpired,
  type DonationListResponse,
  type DonationRecord,
} from "@/lib/donations";

export default function NgoHome() {
  const { user } = useAuth();
  const [available, setAvailable] = useState<DonationRecord[]>([]);
  const [accepted, setAccepted] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [availRes, accRes] = await Promise.all([
        apiFetch<DonationListResponse>("/api/donations/available"),
        apiFetch<DonationListResponse>("/api/donations/accepted"),
      ]);
      setAvailable(availRes.donations || []);
      setAccepted(accRes.donations || []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load your NGO dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeAvailable = useMemo(
    () =>
      available.filter(
        (d) => d.status === "Available" && !isDonationExpired(d.expiresAt),
      ),
    [available],
  );

  const stats = useMemo(() => {
    const inProgressCount = accepted.filter((d) =>
      ["Accepted", "Assigned", "Collected"].includes(d.status),
    ).length;
    const deliveredCount = accepted.filter((d) => d.status === "Delivered").length;
    return [
      { label: "Available now", value: String(activeAvailable.length), hint: "Open to claim" },
      { label: "In progress", value: String(inProgressCount), hint: "Accepted, assigned, or picked up" },
      { label: "Delivered", value: String(deliveredCount), hint: "Completed deliveries" },
      { label: "Total claimed", value: String(accepted.length), hint: "Your organisation" },
    ];
  }, [activeAvailable.length, accepted]);

  const recentActivity = useMemo(() => {
    const events: { id: string; time: string; text: string; sortTs: number }[] = [];
    for (const d of accepted) {
      const volunteer = getDisplayParty(d.assignedVolunteer);
      const restaurantName = getDisplayParty(d.restaurant)?.name || "Restaurant";

      if (d.deliveredAt) {
        events.push({
          id: `${d._id}-delivered`,
          time: formatDateTime(d.deliveredAt),
          text: `${volunteer?.name || "Volunteer"} delivered ${d.foodName} from ${restaurantName}.`,
          sortTs: new Date(d.deliveredAt).getTime(),
        });
      }
      if (d.pickedUpAt || d.collectedAt) {
        const ts = d.pickedUpAt || d.collectedAt;
        events.push({
          id: `${d._id}-collected`,
          time: formatDateTime(ts),
          text: volunteer?.name
            ? `${volunteer.name} picked up ${d.foodName} from ${restaurantName}.`
            : `Marked ${d.foodName} from ${restaurantName} as collected.`,
          sortTs: new Date(ts as string).getTime(),
        });
      }
      if (d.assignedAt) {
        events.push({
          id: `${d._id}-assigned`,
          time: formatDateTime(d.assignedAt),
          text: `${volunteer?.name || "A volunteer"} was assigned to deliver ${d.foodName}.`,
          sortTs: new Date(d.assignedAt).getTime(),
        });
      }
      if (d.acceptedAt) {
        events.push({
          id: `${d._id}-accepted`,
          time: formatDateTime(d.acceptedAt),
          text: `Claimed ${d.foodName} (${d.quantity} ${d.unit}) from ${restaurantName}.`,
          sortTs: new Date(d.acceptedAt).getTime(),
        });
      }
    }
    for (const d of activeAvailable.slice(0, 3)) {
      events.push({
        id: `${d._id}-avail`,
        time: formatDateTime(d.createdAt),
        text: `${getDisplayParty(d.restaurant)?.name || "A kitchen"} listed ${d.foodName}.`,
        sortTs: new Date(d.createdAt).getTime(),
      });
    }
    return events.sort((a, b) => b.sortTs - a.sortTs).slice(0, 4);
  }, [accepted, activeAvailable]);

  return (
    <div>
      <PageHead
        kicker={user?.name || "NGO workspace"}
        title={
          loading
            ? "Checking available surplus food."
            : `${activeAvailable.length} donation${activeAvailable.length === 1 ? "" : "s"} currently available.`
        }
        text="Browse live listings, claim what your kitchen can distribute, and track pickups through collection."
        action={
          <Link
            href="/ngo/discover"
            className="rounded-full bg-persimmon px-4 py-2.5 text-sm text-cream hover:bg-persimmon-deep"
          >
            Discover food
          </Link>
        }
      />

      {loading && <SkeletonCards />}

      {!loading && error && (
        <div className="rounded-[2rem] border border-danger/30 bg-cream p-6 text-sm text-danger">
          <p>{error}</p>
          <Button variant="secondary" className="mt-4" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>

          <div className="mt-8 flex items-end justify-between">
            <h2 className="font-display text-4xl">Available food</h2>
            <Link href="/ngo/discover" className="text-sm underline">
              See all
            </Link>
          </div>

          {activeAvailable.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No available donations right now"
                body="Check back soon or review your claimed listings under Tracking."
                action={
                  <Button href="/ngo/tracking" variant="secondary">
                    Go to tracking
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              {activeAvailable.slice(0, 3).map((d) => {
                const rest = getDisplayParty(d.restaurant);
                return (
                  <article
                    key={d._id}
                    className="card-hover flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-cream"
                  >
                    <div className="relative h-44">
                      <img
                        src={d.imageUrl || "/placeholder-food.svg"}
                        alt={d.foodName}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute left-3 top-3">
                        <Badge>{d.status}</Badge>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
                        {d.category}
                      </p>
                      <h3 className="mt-1 font-display text-[1.65rem] leading-none">
                        {d.foodName}
                      </h3>
                      <p className="mt-2 text-sm text-ink-soft">
                        {rest?.name || "Restaurant"} · {d.pickupAddress}
                      </p>
                      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <dt className="text-xs text-ink-soft">Quantity</dt>
                          <dd className="font-medium">
                            {d.quantity} {d.unit}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-ink-soft">Pickup window</dt>
                          <dd className="font-medium">{d.pickupTime}</dd>
                        </div>
                      </dl>
                      <div className="mt-4 flex items-center gap-2">
                        <Link
                          href={`/ngo/donations/${d._id}`}
                          className="rounded-full bg-pine px-4 py-2 text-sm text-cream hover:bg-pine-mid"
                        >
                          View details
                        </Link>
                        <Link
                          href={`/ngo/donations/${d._id}`}
                          className="rounded-full border border-line px-4 py-2 text-sm"
                        >
                          Claim
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <section className="mt-8 rounded-[2rem] border border-line bg-cream p-5">
            <h2 className="font-display text-3xl">Recent activity</h2>
            {recentActivity.length === 0 ? (
              <p className="mt-3 text-sm text-ink-soft">
                No recent donation or claim activity yet.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {recentActivity.map((a) => (
                  <li key={a.id} className="rounded-2xl bg-paper px-4 py-3">
                    <p className="text-xs text-ink-soft">{a.time}</p>
                    <p className="text-sm">{a.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
