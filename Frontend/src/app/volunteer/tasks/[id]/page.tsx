"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, Button } from "@/components/ui";
import { NeighborhoodMap } from "@/components/map";
import { ApiError, apiFetch } from "@/lib/api";
import {
  formatDateTime,
  getDisplayParty,
  isDonationBlockedByExpiry,
  type DonationRecord,
  type DonationSingleResponse,
} from "@/lib/donations";

interface TaskActionResponse {
  success: boolean;
  message: string;
  task: DonationRecord;
}

const steps = ["Assigned", "Collected", "Delivered"] as const;

export default function TaskPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [task, setTask] = useState<DonationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const fetchTask = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");
      setErrorStatus(null);

      const response = await apiFetch<DonationSingleResponse>(
        `/api/donations/${id}`,
      );

      setTask(response.donation || null);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorStatus(err.status);
        setError(err.message);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load task details.",
        );
      }
      setTask(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchTask();
  }, [fetchTask]);

  const updateTask = async (action: "pickup" | "deliver") => {
    if (!task) return;

    try {
      setBusy(true);
      setError("");
      setMessage("");

      const response = await apiFetch<TaskActionResponse>(
        `/api/donations/${task._id}/${action}`,
        {
          method: "PATCH",
        },
      );

      setTask(response.task);
      setMessage(response.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to update task.",
      );

      await fetchTask();
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-line bg-cream p-6 text-sm text-ink-soft">
        Loading task details...
      </div>
    );
  }

  if (error && !task) {
    const isForbidden = errorStatus === 403;
    const isNotFound = errorStatus === 404 || errorStatus === 400;

    return (
      <div className="rounded-3xl border border-line bg-cream p-6">
        <h2 className="font-display text-2xl">
          {isForbidden
            ? "Access denied"
            : isNotFound
              ? "Assignment not found"
              : "Could not load assignment"}
        </h2>
        <p className="mt-2 text-sm text-danger">{error}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {!isForbidden && !isNotFound && (
            <Button variant="secondary" onClick={fetchTask}>
              Try again
            </Button>
          )}
          <Button href="/volunteer" variant="ghost">
            Back to dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="rounded-3xl border border-line bg-cream p-6">
        <h2 className="font-display text-2xl">Assignment not found</h2>
        <p className="mt-2 text-sm text-ink-soft">
          This task may not belong to your account.
        </p>
        <Link href="/volunteer" className="mt-4 inline-block underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const restaurant = getDisplayParty(task.restaurant);
  const acceptedBy = getDisplayParty(task.acceptedBy);
  const volunteer = getDisplayParty(task.assignedVolunteer);
  const expiredBeforePickup = isDonationBlockedByExpiry(task);
  const currentIndex = steps.indexOf(
    task.status as (typeof steps)[number],
  );
  const progress = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{task.status}</Badge>
          {expiredBeforePickup && <Badge>Expired</Badge>}
        </div>

        <h1 className="display mt-3 text-5xl">{task.foodName}</h1>

        <p className="mt-2 text-ink-soft">
          {task.category} · {task.quantity} {task.unit}
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          Pickup window: {task.pickupTime} · Expires:{" "}
          {formatDateTime(task.expiresAt)}
        </p>

        <ol className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
          {steps.map((step, i) => (
            <li
              key={step}
              className={`rounded-2xl border px-2 py-3 ${
                i <= progress
                  ? "border-pine bg-pine text-cream"
                  : "border-line bg-cream"
              }`}
            >
              {step}
            </li>
          ))}
        </ol>

        {expiredBeforePickup && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-danger/30 bg-cream p-4 text-sm text-danger"
          >
            This donation expired on {formatDateTime(task.expiresAt)} and can no
            longer be picked up.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 rounded-2xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-line bg-cream p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
              Pickup
            </p>
            <p className="mt-2 font-medium">{task.pickupAddress}</p>
            {restaurant?.name && (
              <p className="mt-2 text-sm text-ink-soft">{restaurant.name}</p>
            )}
            {restaurant?.phone && (
              <p className="text-sm text-ink-soft">Phone: {restaurant.phone}</p>
            )}
            {restaurant?.contactPerson && (
              <p className="text-sm text-ink-soft">
                Contact: {restaurant.contactPerson}
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-line bg-cream p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
              Delivery
            </p>
            <p className="mt-2 font-medium">
              {acceptedBy?.address || "NGO address unavailable"}
            </p>
            {acceptedBy?.name && (
              <p className="mt-2 text-sm text-ink-soft">{acceptedBy.name}</p>
            )}
            {acceptedBy?.phone && (
              <p className="text-sm text-ink-soft">Phone: {acceptedBy.phone}</p>
            )}
            {acceptedBy?.contactPerson && (
              <p className="text-sm text-ink-soft">
                Contact: {acceptedBy.contactPerson}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-3 rounded-3xl border border-line bg-paper-deep p-4 text-sm">
          <div>
            <p className="font-medium">Food details</p>
            <p className="mt-1 text-ink-soft">
              {task.description || "No description provided."}
            </p>
          </div>

          <div>
            <p className="font-medium">Allergens</p>
            <p className="mt-1 text-ink-soft">
              {task.allergens && task.allergens.length > 0
                ? task.allergens.join(", ")
                : "None declared"}
            </p>
          </div>

          <div>
            <p className="font-medium">Storage instructions</p>
            <p className="mt-1 text-ink-soft">
              {task.storageInstructions || "None provided"}
            </p>
          </div>

          <div>
            <p className="font-medium">Special instructions</p>
            <p className="mt-1 text-ink-soft">
              {task.specialInstructions || "None provided"}
            </p>
          </div>

          {volunteer && (
            <div className="border-t border-line pt-3">
              <p className="font-medium">Assigned volunteer</p>
              <p className="mt-1 text-ink-soft">
                {volunteer.name}
                {[
                  volunteer.phone,
                  volunteer.neighborhood,
                  volunteer.travelMode,
                ]
                  .filter(Boolean)
                  .join(" · ")
                  ? ` · ${[
                      volunteer.phone,
                      volunteer.neighborhood,
                      volunteer.travelMode,
                    ]
                      .filter(Boolean)
                      .join(" · ")}`
                  : ""}
              </p>
            </div>
          )}

          <div className="space-y-1 border-t border-line pt-3">
            <p>
              Assigned:{" "}
              {task.assignedAt
                ? formatDateTime(task.assignedAt)
                : "Not yet recorded"}
            </p>
            <p>
              Picked up:{" "}
              {task.pickedUpAt || task.collectedAt
                ? formatDateTime(task.pickedUpAt || task.collectedAt)
                : "Not yet recorded"}
            </p>
            <p>
              Delivered:{" "}
              {task.deliveredAt
                ? formatDateTime(task.deliveredAt)
                : "Not yet recorded"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {task.status === "Assigned" && (
            <Button
              onClick={() => updateTask("pickup")}
              disabled={busy || expiredBeforePickup}
            >
              {busy
                ? "Updating..."
                : expiredBeforePickup
                  ? "Expired"
                  : "Mark Picked Up"}
            </Button>
          )}

          {task.status === "Collected" && (
            <Button onClick={() => updateTask("deliver")} disabled={busy}>
              {busy ? "Updating..." : "Mark Delivered"}
            </Button>
          )}

          {task.status === "Delivered" && (
            <div className="rounded-full bg-pine px-5 py-3 text-sm text-cream">
              Delivery completed successfully
            </div>
          )}
        </div>

        {task.status === "Delivered" && (
          <Link
            href="/volunteer/history"
            className="mt-4 inline-block text-sm font-medium underline"
          >
            View delivery history
          </Link>
        )}
      </div>

      <NeighborhoodMap
        route={{
          pickupAddress: task.pickupAddress,
          deliveryAddress: acceptedBy?.address || "NGO",
        }}
      />
    </div>
  );
}
