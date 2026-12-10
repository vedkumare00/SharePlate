"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Button, EmptyState, SkeletonCards } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import {
  DONATION_STATUSES,
  formatDateTime,
  type DonationListResponse,
  type DonationRecord,
  type DonationStatus,
} from "@/lib/donations";

const tabs: Array<DonationStatus | "All"> = ["All", ...DONATION_STATUSES];

export default function ManageDonations() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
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
          : "Unable to load your donations. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDonations();
  }, [fetchDonations]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations.filter((d) => {
      const matchesTab = tab === "All" || d.status === tab;
      const matchesQuery =
        !q ||
        `${d.foodName} ${d.category} ${d.pickupAddress} ${d.description || ""}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesQuery;
    });
  }, [donations, tab, query]);

  return (
    <div>
      <PageHead
        kicker="Donation management"
        title="Every tray, with its status."
        text="Track your live, accepted, collected, and cancelled food donations."
        action={
          <Link
            href="/restaurant/donations/new"
            className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream hover:bg-persimmon-deep"
          >
            Add new donation
          </Link>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-auto scrollbar-thin pb-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
                tab === t
                  ? "bg-pine text-cream"
                  : "border border-line bg-cream"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search food or category"
          className="rounded-2xl border border-line bg-cream px-4 py-2.5 text-sm md:w-64"
        />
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

      {!loading && !error && rows.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title={
              donations.length === 0
                ? "No donations published yet"
                : "No donations match this filter"
            }
            body={
              donations.length === 0
                ? "Publish your first surplus food listing to connect with nearby NGOs."
                : "Try switching status tabs or clearing your search."
            }
            action={
              donations.length === 0 ? (
                <Button href="/restaurant/donations/new">Add new donation</Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setTab("All");
                    setQuery("");
                  }}
                >
                  Reset filters
                </Button>
              )
            }
          />
        </div>
      )}

      {!loading && !error && rows.length > 0 && (
        <>
          <div className="mt-4 space-y-3 md:hidden">
            {rows.map((d) => (
              <Link
                key={d._id}
                href={`/restaurant/donations/${d._id}`}
                className="block rounded-3xl border border-line bg-cream p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{d.foodName}</p>
                    <p className="text-xs text-ink-soft">{d.category}</p>
                  </div>
                  <Badge>{d.status}</Badge>
                </div>
                <p className="mt-2 text-sm text-ink-soft">
                  {d.quantity} {d.unit} · {d.pickupTime}
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-4 hidden overflow-hidden rounded-[2rem] border border-line bg-cream md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-ink-soft">
                <tr>
                  <th className="px-5 py-3 font-medium">Donation</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Quantity</th>
                  <th className="px-3 py-3 font-medium">Pickup window</th>
                  <th className="px-3 py-3 font-medium">Expires</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d._id} className="border-t border-line">
                    <td className="px-5 py-3 font-medium">{d.foodName}</td>
                    <td className="px-3 py-3">{d.category}</td>
                    <td className="px-3 py-3">
                      {d.quantity} {d.unit}
                    </td>
                    <td className="px-3 py-3">{d.pickupTime}</td>
                    <td className="px-3 py-3">{formatDateTime(d.expiresAt)}</td>
                    <td className="px-3 py-3">
                      <Badge>{d.status}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/restaurant/donations/${d._id}`}
                        className="underline"
                      >
                        Details
                      </Link>
                      {d.status === "Available" && (
                        <Link
                          href={`/restaurant/donations/${d._id}/edit`}
                          className="ml-3 underline"
                        >
                          Edit
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
