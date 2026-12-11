
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, Button } from "@/components/ui";
import { NeighborhoodMap } from "@/components/map";
import { apiFetch } from "@/lib/api";

interface VolunteerTask {
  _id: string;
  foodName: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  pickupAddress: string;
  pickupTime: string;
  status: "Assigned" | "Collected" | "Delivered";
  assignedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  restaurant?: {
    name: string;
    phone: string;
    address: string;
  };
  acceptedBy?: {
    name: string;
    phone: string;
    address: string;
  };
}

interface TasksResponse {
  success: boolean;
  count: number;
  tasks: VolunteerTask[];
}

interface TaskActionResponse {
  success: boolean;
  message: string;
  task: VolunteerTask;
}

const steps = ["Assigned", "Collected", "Delivered"] as const;

export default function TaskPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [task, setTask] = useState<VolunteerTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchTask = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch<TasksResponse>(
        "/api/donations/volunteer/my-tasks"
      );

      const currentTask = (response.tasks || []).find(
        (item) => item._id === id
      );

      setTask(currentTask || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load task details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTask();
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
        }
      );

      setTask(response.task);
      setMessage(response.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update task."
      );

      await fetchTask();
    } finally {
      setBusy(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Not yet recorded";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return <p className="p-6">Loading task details...</p>;
  }

  if (error && !task) {
    return (
      <div className="rounded-3xl bg-cream p-6">
        <p className="text-red-600">{error}</p>
        <button onClick={fetchTask} className="mt-4 underline">
          Try again
        </button>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="rounded-3xl bg-cream p-6">
        <h2 className="font-display text-2xl">
          Assignment not found
        </h2>
        <p className="mt-2 text-ink-soft">
          This task may not belong to your account.
        </p>
        <Link href="/volunteer" className="mt-4 inline-block underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const currentIndex = steps.indexOf(task.status);
  const progress = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
      <div>
        <Badge>{task.status}</Badge>

        <h1 className="display mt-3 text-5xl">
          {task.foodName}
        </h1>

        <p className="mt-2 text-ink-soft">
          {task.category} · {task.quantity} {task.unit}
        </p>

        <p className="mt-2 text-sm text-ink-soft">
          Pickup window: {task.pickupTime}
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
            <p className="mt-2 font-medium">
              {task.pickupAddress}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              {task.restaurant?.name}
            </p>
            <p className="text-sm text-ink-soft">
              {task.restaurant?.phone}
            </p>
          </div>

          <div className="rounded-3xl border border-line bg-cream p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
              Delivery
            </p>
            <p className="mt-2 font-medium">
              {task.acceptedBy?.address || "NGO address unavailable"}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              {task.acceptedBy?.name}
            </p>
            <p className="text-sm text-ink-soft">
              {task.acceptedBy?.phone}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-3xl border border-line bg-paper-deep p-4 text-sm">
          <p className="font-medium">Food details</p>
          <p className="mt-1 text-ink-soft">
            {task.description}
          </p>

          <div className="mt-4 space-y-2">
            <p>Assigned: {formatDate(task.assignedAt)}</p>
            <p>Picked up: {formatDate(task.pickedUpAt)}</p>
            <p>Delivered: {formatDate(task.deliveredAt)}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {task.status === "Assigned" && (
            <Button
              onClick={() => updateTask("pickup")}
              disabled={busy}
            >
              {busy ? "Updating..." : "Mark Picked Up"}
            </Button>
          )}

          {task.status === "Collected" && (
            <Button
              onClick={() => updateTask("deliver")}
              disabled={busy}
            >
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
          deliveryAddress: task.acceptedBy?.address || "NGO",
        }}
      />
    </div>
  );
}
