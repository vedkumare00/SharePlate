"use client";

import { useState } from "react";
import Link from "next/link";
import { ApiError, apiFetch } from "@/lib/api";
import {
  formatDateTime,
  getDisplayParty,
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
  const expired = isDonationExpired(donation.expiresAt);
  const isAvailable = donation.status === "Available" && !expired;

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
          <Badge>{donation.status}</Badge>
          {donation.status === "Available" && expired && <Badge>Expired</Badge>}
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

        {(donation.status === "Accepted" || donation.status === "Collected") &&
          acceptedBy && (
            <div className="mt-5 rounded-3xl border border-line bg-mist p-4 text-sm">
              <p className="font-medium text-pine">
                Accepted by {acceptedBy.name}
              </p>
              {acceptedBy.phone && (
                <p className="mt-1 text-pine">Phone: {acceptedBy.phone}</p>
              )}
              {acceptedBy.address && (
                <p className="text-pine">Address: {acceptedBy.address}</p>
              )}
              {donation.acceptedAt && (
                <p className="mt-1 text-xs text-pine">
                  Accepted {formatDateTime(donation.acceptedAt)}
                  {donation.collectedAt
                    ? ` · Collected ${formatDateTime(donation.collectedAt)}`
                    : ""}
                </p>
              )}
            </div>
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
              disabled={actionLoading}
              onClick={handleCollect}
            >
              {actionLoading ? "Updating..." : "Mark as collected"}
            </Button>
          )}

          {mode === "ngo" &&
            (donation.status === "Accepted" ||
              donation.status === "Collected") && (
              <Button href="/ngo/tracking" variant="secondary">
                Track this donation
              </Button>
            )}

          {mode === "restaurant" && donation.status === "Available" && (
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
