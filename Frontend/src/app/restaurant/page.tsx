"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AreaChart } from "@/components/charts";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Button, EmptyState, SkeletonCards, StatCard } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { ApiError, apiFetch } from "@/lib/api";
import {
  buildMonthlyDonationSeries,
  formatDateTime,
  getDisplayParty,
  isDonationExpired,
  type DonationListResponse,
  type DonationRecord,
} from "@/lib/donations";

export default function RestaurantHome() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<DonationListResponse>("/api/donations/my-donations");
      setDonations(res.donations || []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load your restaurant dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDonations();
  }, [fetchDonations]);

  const stats = useMemo(() => {
    const total = donations.length;
    const available = donations.filter(
      (d) => d.status === "Available" && !isDonationExpired(d.expiresAt),
    ).length;
    const accepted = donations.filter((d) => d.status === "Accepted").length;
    const collected = donations.filter((d) => d.status === "Collected").length;
    return [
      { label: "Total donations", value: String(total), hint: "All listings" },
      { label: "Available now", value: String(available), hint: "Open for NGOs" },
      { label: "Accepted", value: String(accepted), hint: "Claimed by NGO" },
      { label: "Collected", value: String(collected), hint: "Handed over" },
    ];
  }, [donations]);

  const monthlySeries = useMemo(
    () => buildMonthlyDonationSeries(donations),
    [donations],
  );

  const recentActivity = useMemo(() => {
    const items: { id: string; time: string; text: string; sortTs: number }[] = [];
    for (const d of donations) {
      if (d.collectedAt) {
        items.push({
          id: `${d._id}-collected`,
          time: formatDateTime(d.collectedAt),
          text: `${d.foodName} was collected${getDisplayParty(d.acceptedBy)?.name ? ` by ${getDisplayParty(d.acceptedBy)?.name}` : ""}.`,
          sortTs: new Date(d.collectedAt).getTime(),
        });
      }
      if (d.acceptedAt) {
        items.push({
          id: `${d._id}-accepted`,
          time: formatDateTime(d.acceptedAt),
          text: `${getDisplayParty(d.acceptedBy)?.name || "An NGO"} accepted ${d.foodName}.`,
          sortTs: new Date(d.acceptedAt).getTime(),
        });
      }
      if (d.status === "Cancelled") {
        items.push({
          id: `${d._id}-cancelled`,
          time: formatDateTime(d.updatedAt),
          text: `${d.foodName} was cancelled.`,
          sortTs: new Date(d.updatedAt).getTime(),
        });
      }
      items.push({
        id: `${d._id}-created`,
        time: formatDateTime(d.createdAt),
        text: `Published ${d.foodName} (${d.quantity} ${d.unit}).`,
        sortTs: new Date(d.createdAt).getTime(),
      });
    }
    return items.sort((a, b) => b.sortTs - a.sortTs).slice(0, 5);
  }, [donations]);

  const recentDonations = useMemo(() => donations.slice(0, 5), [donations]);

  const availableCount = stats[1]?.value ?? "0";
  const acceptedCount = stats[2]?.value ?? "0";

  return (
    <div>
      <PageHead
        kicker={user?.name || "Restaurant workspace"}
        title={
          loading
            ? "Loading your kitchen overview."
            : donations.length === 0
              ? "Ready when your kitchen has surplus."
              : `${availableCount} active listing${availableCount === "1" ? "" : "s"} and ${acceptedCount} accepted.`
        }
        text="Every listing, claim, and handover for your kitchen comes directly from your SharePlate records."
        action={
          <Link
            href="/restaurant/donations/new"
            className="rounded-full bg-persimmon px-4 py-2.5 text-sm text-cream hover:bg-persimmon-deep"
          >
            Add new donation
          </Link>
        }
      />

      {loading && <SkeletonCards />}

      {!loading && error && (
        <div className="rounded-[2rem] border border-danger/30 bg-cream p-6 text-sm text-danger">
          <p>{error}</p>
          <Button variant="secondary" className="mt-4" onClick={fetchDonations}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && donations.length === 0 && (
        <EmptyState
          title="No donations published yet"
          body="Create your first surplus food listing so nearby verified NGOs can view and claim it."
          action={<Button href="/restaurant/donations/new">Add new donation</Button>}
        />
      )}

      {!loading && !error && donations.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
            <section className="rounded-[2rem] border border-line bg-cream p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-3xl">Quantities listed</h2>
                <p className="text-xs text-ink-soft">Last 6 months</p>
              </div>
              <AreaChart data={monthlySeries} />
            </section>

            <section className="rounded-[2rem] border border-line bg-cream p-5">
              <h2 className="font-display text-3xl">Recent activity</h2>
              <ul className="mt-4 space-y-4">
                {recentActivity.map((a) => (
                  <li key={a.id} className="border-b border-line pb-3 last:border-0">
                    <p className="text-xs text-ink-soft">{a.time}</p>
                    <p className="text-sm">{a.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="mt-6 overflow-hidden rounded-[2rem] border border-line bg-cream">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="font-display text-3xl">Recent donations</h2>
              <Link href="/restaurant/donations" className="text-sm underline">
                Manage all
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="px-5 py-2 font-medium">Donation</th>
                    <th className="px-3 py-2 font-medium">Quantity</th>
                    <th className="px-3 py-2 font-medium">Pickup window</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDonations.map((d) => (
                    <tr key={d._id} className="border-t border-line">
                      <td className="px-5 py-3">
                        <Link
                          href={`/restaurant/donations/${d._id}`}
                          className="font-medium underline"
                        >
                          {d.foodName}
                        </Link>
                        <p className="text-xs text-ink-soft">{d.category}</p>
                      </td>
                      <td className="px-3 py-3">
                        {d.quantity} {d.unit}
                      </td>
                      <td className="px-3 py-3">{d.pickupTime}</td>
                      <td className="px-3 py-3">
                        <Badge>{d.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
