"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Button, EmptyState, SkeletonCards } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import {
  DONATION_STATUSES,
  formatDateTime,
  getDisplayParty,
  getEffectiveDonationStatus,
  isDonationBlockedByExpiry,
  isDonationExpired,
  type DonationListResponse,
  type DonationRecord,
  type DonationStatus,
} from "@/lib/donations";

const tabs: Array<DonationStatus | "All"> = [
  "All",
  ...DONATION_STATUSES,
  "Expired",
];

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
      const effectiveStatus = getEffectiveDonationStatus(d);
      const blockedByExpiry = isDonationBlockedByExpiry(d);
      const matchesTab =
        tab === "All" ||
        effectiveStatus === tab ||
        (tab === "Expired" && blockedByExpiry);

      const ngoName = getDisplayParty(d.acceptedBy)?.name || "";
      const volName = getDisplayParty(d.assignedVolunteer)?.name || "";
      const matchesQuery =
        !q ||
        `${d.foodName} ${d.category} ${d.pickupAddress} ${d.description || ""} ${ngoName} ${volName}`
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
        text="Track live, accepted, volunteer-assigned, picked up, delivered, cancelled, and expired food donations."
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
          placeholder="Search food, NGO, or volunteer"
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
            {rows.map((d) => {
              const displayStatus = getEffectiveDonationStatus(d);
              const blockedByExpiry = isDonationBlockedByExpiry(d);
              const ngo = getDisplayParty(d.acceptedBy);
              const volunteer = getDisplayParty(d.assignedVolunteer);
              return (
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
                    <div className="flex flex-wrap gap-1">
                      <Badge>{displayStatus}</Badge>
                      {blockedByExpiry && displayStatus !== "Expired" && (
                        <Badge>Expired</Badge>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">
                    {d.quantity} {d.unit} · {d.pickupTime}
                  </p>
                  {(ngo || volunteer) && (
                    <p className="mt-1 text-xs text-pine">
                      {ngo ? `NGO: ${ngo.name}` : ""}
                      {volunteer ? ` · Volunteer: ${volunteer.name}` : ""}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 hidden overflow-hidden rounded-[2rem] border border-line bg-cream md:block">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-ink-soft">
                <tr>
                  <th className="px-5 py-3 font-medium">Donation</th>
                  <th className="px-3 py-3 font-medium">Quantity</th>
                  <th className="px-3 py-3 font-medium">Pickup window</th>
                  <th className="px-3 py-3 font-medium">NGO &amp; Volunteer</th>
                  <th className="px-3 py-3 font-medium">Expires</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const displayStatus = getEffectiveDonationStatus(d);
                  const blockedByExpiry = isDonationBlockedByExpiry(d);
                  const ngo = getDisplayParty(d.acceptedBy);
                  const volunteer = getDisplayParty(d.assignedVolunteer);
                  const canEdit =
                    d.status === "Available" && !isDonationExpired(d.expiresAt);
                  return (
                    <tr key={d._id} className="border-t border-line">
                      <td className="px-5 py-3">
                        <p className="font-medium">{d.foodName}</p>
                        <p className="text-xs text-ink-soft">{d.category}</p>
                      </td>
                      <td className="px-3 py-3">
                        {d.quantity} {d.unit}
                      </td>
                      <td className="px-3 py-3">{d.pickupTime}</td>
                      <td className="px-3 py-3 text-xs">
                        {ngo ? (
                          <div>
                            <p className="font-medium text-ink">{ngo.name}</p>
                            {volunteer ? (
                              <p className="text-pine">
                                Vol: {volunteer.name}
                                {volunteer.phone ? ` · ${volunteer.phone}` : ""}
                              </p>
                            ) : (
                              <p className="text-ink-soft">Awaiting volunteer</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">{formatDateTime(d.expiresAt)}</td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge>{displayStatus}</Badge>
                          {blockedByExpiry && displayStatus !== "Expired" && (
                            <Badge>Expired</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <Link
                          href={`/restaurant/donations/${d._id}`}
                          className="underline"
                        >
                          Details
                        </Link>
                        {canEdit && (
                          <Link
                            href={`/restaurant/donations/${d._id}/edit`}
                            className="ml-3 underline"
                          >
                            Edit
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
