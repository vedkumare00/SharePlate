"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, Button, EmptyState, SkeletonCards, Toast } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import {
  NGO_TRACKING_STATUSES,
  formatDateTime,
  getDisplayParty,
  isDonationBlockedByExpiry,
  type DonationListResponse,
  type DonationRecord,
  type DonationSingleResponse,
} from "@/lib/donations";

const stages = ["All", ...NGO_TRACKING_STATUSES] as const;

export default function TrackingPage() {
  const [stage, setStage] = useState<(typeof stages)[number]>("All");
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [collectingId, setCollectingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadAccepted = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<DonationListResponse>("/api/donations/accepted");
      setDonations(res.donations || []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load your accepted donations.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccepted();
  }, [loadAccepted]);

  const rows = useMemo(() => {
    if (stage === "All") return donations;
    return donations.filter((d) => d.status === stage);
  }, [donations, stage]);

  async function handleMarkCollected(id: string) {
    setCollectingId(id);
    setActionError("");
    try {
      const res = await apiFetch<DonationSingleResponse>(
        `/api/donations/${id}/collect`,
        { method: "PATCH" },
      );
      setDonations((prev) =>
        prev.map((item) => (item._id === id ? res.donation : item)),
      );
      setToast(res.message || "Donation marked as collected.");
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Unable to mark donation as collected.",
      );
    } finally {
      setCollectingId(null);
    }
  }

  return (
    <div>
      <PageHead
        kicker="Tracking"
        title="From claim to the kitchen door."
        text="Monitor donations claimed by your organisation from acceptance and volunteer assignment through delivery."
      />

      <div className="flex gap-2 overflow-auto scrollbar-thin">
        {stages.map((s) => (
          <button
            key={s}
            onClick={() => setStage(s)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
              stage === s ? "bg-pine text-cream" : "border border-line bg-cream"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {actionError && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {actionError}
        </p>
      )}

      {loading && (
        <div className="mt-6">
          <SkeletonCards />
        </div>
      )}

      {!loading && error && (
        <div className="mt-6 rounded-[2rem] border border-danger/30 bg-cream p-6 text-sm text-danger">
          <p>{error}</p>
          <Button variant="secondary" className="mt-4" onClick={loadAccepted}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && rows.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title={
              donations.length === 0
                ? "No claimed donations yet"
                : `No ${stage.toLowerCase()} donations`
            }
            body={
              donations.length === 0
                ? "Browse available surplus food on Discover and claim a listing for your kitchen."
                : "Try switching tabs to view your other claimed donations."
            }
            action={
              donations.length === 0 ? (
                <Button href="/ngo/discover">Discover food</Button>
              ) : (
                <Button variant="secondary" onClick={() => setStage("All")}>
                  Show all
                </Button>
              )
            }
          />
        </div>
      )}

      {!loading && !error && rows.length > 0 && (
        <div className="mt-5 space-y-3">
          {rows.map((d) => {
            const restaurant = getDisplayParty(d.restaurant);
            const volunteer = getDisplayParty(d.assignedVolunteer);
            const expiredBeforeCollection = isDonationBlockedByExpiry(d);
            const stepIndex = NGO_TRACKING_STATUSES.indexOf(
              d.status as (typeof NGO_TRACKING_STATUSES)[number],
            );

            return (
              <article
                key={d._id}
                className="grid gap-4 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-[120px_1fr_auto] md:items-center"
              >
                <img
                  src={d.imageUrl || "/placeholder-food.svg"}
                  alt={d.foodName}
                  className="h-24 w-full rounded-2xl object-cover md:w-28"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl leading-none">
                      {d.foodName}
                    </h3>
                    <Badge>{d.status}</Badge>
                    {expiredBeforeCollection && <Badge>Expired</Badge>}
                  </div>

                  {stepIndex >= 0 && (
                    <div className="mt-2.5 flex max-w-md gap-1">
                      {NGO_TRACKING_STATUSES.map((step, idx) => (
                        <span
                          key={step}
                          title={step}
                          className={`h-1.5 flex-1 rounded-full ${
                            idx <= stepIndex ? "bg-pine" : "bg-paper-deep"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <p className="mt-2 text-sm text-ink-soft">
                    {restaurant?.name || "Restaurant"}
                    {restaurant?.phone ? ` (${restaurant.phone})` : ""} ·{" "}
                    {d.pickupAddress}
                  </p>
                  <p className="text-sm">
                    Pickup: {d.pickupTime} ·{" "}
                    <span className={expiredBeforeCollection ? "font-medium text-danger" : undefined}>
                      Expires {formatDateTime(d.expiresAt)}
                    </span>{" "}
                    · {d.quantity} {d.unit}
                  </p>
                  {expiredBeforeCollection && (
                    <p className="mt-1 text-xs font-medium text-danger">
                      Expired before collection — handover disabled.
                    </p>
                  )}

                  {volunteer && (
                    <p className="mt-1.5 text-sm text-pine">
                      Volunteer: <span className="font-medium">{volunteer.name}</span>
                      {volunteer.phone ? ` · ${volunteer.phone}` : ""}
                      {volunteer.neighborhood ? ` · ${volunteer.neighborhood}` : ""}
                      {volunteer.travelMode ? ` (${volunteer.travelMode})` : ""}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-ink-soft">
                    {d.acceptedAt ? `Accepted ${formatDateTime(d.acceptedAt)}` : ""}
                    {d.assignedAt ? ` · Assigned ${formatDateTime(d.assignedAt)}` : ""}
                    {(d.pickedUpAt || d.collectedAt)
                      ? ` · Picked up ${formatDateTime(d.pickedUpAt || d.collectedAt)}`
                      : ""}
                    {d.deliveredAt ? ` · Delivered ${formatDateTime(d.deliveredAt)}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {d.status === "Accepted" && (
                    <Button
                      variant="pine"
                      disabled={collectingId === d._id || expiredBeforeCollection}
                      onClick={() => handleMarkCollected(d._id)}
                    >
                      {collectingId === d._id
                        ? "Updating..."
                        : expiredBeforeCollection
                          ? "Expired"
                          : "Mark collected"}
                    </Button>
                  )}
                  <Link
                    href={`/ngo/donations/${d._id}`}
                    className="rounded-full border border-line px-4 py-2 text-center text-sm"
                  >
                    Open
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
