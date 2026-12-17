"use client";

import { useState } from "react";
import Link from "next/link";
import { ApiError, apiFetch } from "@/lib/api";
import {
  DONATION_LIFECYCLE_STEPS,
  NGO_TRACKING_STATUSES,
  formatDateTime,
  getDisplayParty,
  getEffectiveDonationStatus,
  isDonationBlockedByExpiry,
  isDonationExpired,
  type DonationRecord,
  type DonationSingleResponse,
} from "@/lib/donations";
import { Badge, Button, Modal, Toast } from "./ui";

export function LiveDonationDetail({
  donation,
  mode,
  onUpdated,
}: {
  donation: DonationRecord;
  mode: "restaurant" | "ngo";
  onUpdated?: (updated: DonationRecord) => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const restaurant = getDisplayParty(donation.restaurant);
  const acceptedBy = getDisplayParty(donation.acceptedBy);
  const volunteer = getDisplayParty(donation.assignedVolunteer);
  const expired = isDonationExpired(donation.expiresAt);
  const blockedByExpiry = isDonationBlockedByExpiry(donation);
  const isAvailable = donation.status === "Available" && !expired;
  const effectiveStatus = getEffectiveDonationStatus(donation);
  const ngoStepIndex = NGO_TRACKING_STATUSES.indexOf(
    donation.status as (typeof NGO_TRACKING_STATUSES)[number],
  );
  const restaurantStepIndex = DONATION_LIFECYCLE_STEPS.indexOf(
    donation.status as (typeof DONATION_LIFECYCLE_STEPS)[number],
  );

  async function handleAccept() {
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch<DonationSingleResponse>(
        `/api/donations/${donation._id}/accept`,
        { method: "PATCH" },
      );
      setConfirmOpen(false);
      setToast(res.message || "Donation accepted successfully.");
      onUpdated?.(res.donation);
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Unable to accept this donation. Please try again.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCancel() {
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch<DonationSingleResponse>(
        `/api/donations/${donation._id}/cancel`,
        { method: "PATCH" },
      );
      setConfirmOpen(false);
      setToast(res.message || "Donation cancelled.");
      onUpdated?.(res.donation);
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Unable to cancel this donation. Please try again.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCollect() {
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch<DonationSingleResponse>(
        `/api/donations/${donation._id}/collect`,
        { method: "PATCH" },
      );
      setToast(res.message || "Donation marked as collected.");
      onUpdated?.(res.donation);
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Unable to mark donation as collected.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <img
          src={donation.imageUrl || "/placeholder-food.svg"}
          alt={donation.foodName}
          className="h-[400px] w-full rounded-[2rem] border border-line object-cover"
        />
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{effectiveStatus}</Badge>
          {blockedByExpiry && effectiveStatus !== "Expired" && (
            <Badge>Expired</Badge>
          )}
        </div>

        <h1 className="display mt-3 text-4xl sm:text-5xl">{donation.foodName}</h1>
        {donation.description && (
          <p className="mt-3 text-ink-soft">{donation.description}</p>
        )}

        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-ink-soft">Quantity</dt>
            <dd className="font-medium">
              {donation.quantity} {donation.unit}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Category</dt>
            <dd className="font-medium">{donation.category}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Prepared</dt>
            <dd className="font-medium">{formatDateTime(donation.preparedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Expires</dt>
            <dd className="font-medium">{formatDateTime(donation.expiresAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Pickup window</dt>
            <dd className="font-medium">{donation.pickupTime}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Listed</dt>
            <dd className="font-medium">{formatDateTime(donation.createdAt)}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-3xl bg-paper-deep p-4 text-sm">
          <p className="font-medium">
            Pickup address{restaurant?.name ? ` · ${restaurant.name}` : ""}
          </p>
          <p className="mt-1">{donation.pickupAddress}</p>
          {restaurant?.phone && (
            <p className="mt-1 text-ink-soft">Phone: {restaurant.phone}</p>
          )}
          {restaurant?.contactPerson && (
            <p className="text-ink-soft">Contact: {restaurant.contactPerson}</p>
          )}
          {donation.specialInstructions && (
            <p className="mt-2 text-ink-soft">{donation.specialInstructions}</p>
          )}
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div>
            <p className="font-medium">Storage instructions</p>
            <p className="text-ink-soft">
              {donation.storageInstructions || "None provided"}
            </p>
          </div>
          <div>
            <p className="font-medium">Allergens</p>
            <p className="text-ink-soft">
              {donation.allergens && donation.allergens.length > 0
                ? donation.allergens.join(", ")
                : "None declared"}
            </p>
          </div>
        </div>

        {mode === "restaurant" && (
          <div className="mt-5 rounded-3xl border border-line bg-cream p-4 text-sm">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
              Delivery progress
            </p>
            {donation.status === "Cancelled" || effectiveStatus === "Expired" ? (
              <p className="mt-2 text-sm text-danger">
                {donation.status === "Cancelled"
                  ? "This donation was cancelled and is no longer active."
                  : "This donation expired before being accepted or collected."}
              </p>
            ) : (
              <>
                <ol className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[11px]">
                  {DONATION_LIFECYCLE_STEPS.map((step, i) => (
                    <li
                      key={step}
                      className={`rounded-xl px-1.5 py-2 ${
                        i <= restaurantStepIndex
                          ? "bg-pine text-cream"
                          : "bg-paper text-ink-soft"
                      }`}
                    >
                      {step}
                    </li>
                  ))}
                </ol>
                {blockedByExpiry && (
                  <p className="mt-3 text-sm text-danger">
                    This donation expired on {formatDateTime(donation.expiresAt)} before pickup was completed.
                  </p>
                )}
              </>
            )}

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-ink-soft">Posted</dt>
                <dd className="font-medium">{formatDateTime(donation.createdAt)}</dd>
              </div>
              {donation.acceptedAt && (
                <div>
                  <dt className="text-ink-soft">Accepted</dt>
                  <dd className="font-medium">{formatDateTime(donation.acceptedAt)}</dd>
                </div>
              )}
              {donation.assignedAt && (
                <div>
                  <dt className="text-ink-soft">Assigned</dt>
                  <dd className="font-medium">{formatDateTime(donation.assignedAt)}</dd>
                </div>
              )}
              {(donation.pickedUpAt || donation.collectedAt) && (
                <div>
                  <dt className="text-ink-soft">
                    {donation.pickedUpAt ? "Picked up" : "Collected"}
                  </dt>
                  <dd className="font-medium">
                    {formatDateTime(donation.pickedUpAt || donation.collectedAt)}
                  </dd>
                </div>
              )}
              {donation.deliveredAt && (
                <div>
                  <dt className="text-ink-soft">Delivered</dt>
                  <dd className="font-medium">{formatDateTime(donation.deliveredAt)}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {(donation.status === "Accepted" ||
          donation.status === "Assigned" ||
          donation.status === "Collected" ||
          donation.status === "Delivered") &&
          (acceptedBy || volunteer) && (
            <div className="mt-5 rounded-3xl border border-line bg-mist p-4 text-sm">
              {acceptedBy && (
                <>
                  <p className="font-medium text-pine">
                    Accepted by {acceptedBy.name}
                  </p>
                  {acceptedBy.phone && (
                    <p className="mt-1 text-pine">Phone: {acceptedBy.phone}</p>
                  )}
                  {acceptedBy.address && (
                    <p className="text-pine">Address: {acceptedBy.address}</p>
                  )}
                </>
              )}

              {mode === "ngo" && ngoStepIndex >= 0 && (
                <ol className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[11px]">
                  {NGO_TRACKING_STATUSES.map((step, i) => (
                    <li
                      key={step}
                      className={`rounded-xl px-2 py-1.5 ${
                        i <= ngoStepIndex
                          ? "bg-pine text-cream"
                          : "bg-cream text-ink-soft"
                      }`}
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              )}

              {volunteer && (
                <div className={`${acceptedBy ? "mt-3 border-t border-pine/15 pt-3" : ""} text-pine`}>
                  <p className="font-medium">
                    Assigned volunteer: {volunteer.name}
                  </p>
                  <p className="mt-0.5 text-xs">
                    {[
                      volunteer.phone ? `Phone: ${volunteer.phone}` : null,
                      volunteer.neighborhood || null,
                      volunteer.travelMode || null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              )}

              <p className="mt-2 text-xs text-pine">
                {donation.acceptedAt ? `Accepted ${formatDateTime(donation.acceptedAt)}` : ""}
                {donation.assignedAt
                  ? ` · Assigned ${formatDateTime(donation.assignedAt)}`
                  : ""}
                {(donation.pickedUpAt || donation.collectedAt)
                  ? ` · ${donation.pickedUpAt ? "Picked up" : "Collected"} ${formatDateTime(donation.pickedUpAt || donation.collectedAt)}`
                  : ""}
                {donation.deliveredAt
                  ? ` · Delivered ${formatDateTime(donation.deliveredAt)}`
                  : ""}
              </p>
            </div>
          )}

        {mode === "ngo" && blockedByExpiry && (
          <p role="alert" className="mt-4 rounded-2xl border border-danger/30 bg-cream p-3 text-sm text-danger">
            This donation expired on {formatDateTime(donation.expiresAt)} and can no longer be claimed or collected.
          </p>
        )}

        {actionError && !confirmOpen && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {actionError}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {mode === "ngo" && isAvailable && (
            <Button
              onClick={() => {
                setActionError("");
                setConfirmOpen(true);
              }}
            >
              Claim food
            </Button>
          )}

          {mode === "ngo" && donation.status === "Accepted" && (
            <Button
              variant="pine"
              disabled={actionLoading || expired}
              onClick={handleCollect}
            >
              {actionLoading
                ? "Updating..."
                : expired
                  ? "Expired"
                  : "Mark as collected"}
            </Button>
          )}

          {mode === "ngo" &&
            (donation.status === "Accepted" ||
              donation.status === "Assigned" ||
              donation.status === "Collected" ||
              donation.status === "Delivered") && (
              <Button href="/ngo/tracking" variant="secondary">
                Track this donation
              </Button>
            )}

          {mode === "restaurant" && isAvailable && (
            <>
              <Button
                href={`/restaurant/donations/${donation._id}/edit`}
                variant="pine"
              >
                Edit donation
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setActionError("");
                  setConfirmOpen(true);
                }}
              >
                Cancel donation
              </Button>
            </>
          )}

          <Link
            href={mode === "ngo" ? "/ngo/discover" : "/restaurant/donations"}
            className="rounded-full px-4 py-2 text-sm hover:bg-ink/5"
          >
            Back
          </Link>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        title={
          mode === "ngo"
            ? "Claim this donation?"
            : "Cancel this donation?"
        }
        onClose={() => {
          if (!actionLoading) setConfirmOpen(false);
        }}
      >
        <p className="text-sm text-ink-soft">
          {mode === "ngo"
            ? `Your organisation will be recorded as claiming ${donation.quantity} ${donation.unit} of ${donation.foodName}. Pickup window: ${donation.pickupTime}.`
            : `Cancelling "${donation.foodName}" will immediately remove it from NGO discovery. This cannot be undone.`}
        </p>
        {actionError && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {actionError}
          </p>
        )}
        <div className="mt-5 flex gap-2">
          <Button
            variant={mode === "restaurant" ? "danger" : "primary"}
            disabled={actionLoading}
            onClick={mode === "ngo" ? handleAccept : handleCancel}
          >
            {actionLoading
              ? mode === "ngo"
                ? "Claiming..."
                : "Cancelling..."
              : mode === "ngo"
                ? "Confirm claim"
                : "Confirm cancel"}
          </Button>
          <Button
            variant="ghost"
            disabled={actionLoading}
            onClick={() => setConfirmOpen(false)}
          >
            Keep it
          </Button>
        </div>
      </Modal>

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
