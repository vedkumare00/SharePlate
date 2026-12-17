
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatDateTime, isDonationExpired } from "@/lib/donations";

interface VolunteerTask {
  _id: string;
  foodName: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  pickupAddress: string;
  pickupTime: string;
  expiresAt: string;
  imageUrl?: string;
  restaurant?: {
    name: string;
    phone: string;
    address: string;
  };
  acceptedBy?: {
    name: string;
    address: string;
  };
  status: string;
}

interface AvailableTasksResponse {
  success: boolean;
  count: number;
  tasks: VolunteerTask[];
}

interface AcceptTaskResponse {
  success: boolean;
  message: string;
  task: VolunteerTask;
}

export default function AvailablePage() {
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch<AvailableTasksResponse>(
        "/api/donations/volunteer/available"
      );

      const openTasks = (response.tasks || []).filter(
        (task) => !isDonationExpired(task.expiresAt)
      );
      setTasks(openTasks);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load available tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAccept = async (taskId: string) => {
    try {
      setAcceptingId(taskId);
      setError("");
      setSuccess("");

      const response = await apiFetch<AcceptTaskResponse>(
        `/api/donations/${taskId}/assign`,
        {
          method: "PATCH",
        }
      );

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );

      setSuccess(response.message || "Task accepted successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to accept this task."
      );

      // Refresh in case another volunteer accepted the task.
      await fetchTasks();
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div>
      <PageHead
        kicker="Open board"
        title="Assignments you can still take."
        text="Choose an available food donation and accept the delivery task."
      />

      {error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
          <p className="mt-2">
            You can now find this task in your assigned tasks.
          </p>
          <Link
            href="/volunteer"
            className="mt-2 inline-block font-semibold underline"
          >
            Go to dashboard
          </Link>
        </div>
      )}

      {loading ? (
        <div className="rounded-[2rem] border border-line bg-cream p-8 text-center">
          Loading available tasks...
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-[2rem] border border-line bg-cream p-8 text-center">
          <h2 className="font-display text-2xl">
            No available tasks right now
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            New delivery tasks will appear here when NGOs accept donations.
          </p>

          <button
            onClick={fetchTasks}
            className="mt-4 rounded-full bg-pine px-5 py-2 text-sm text-cream"
          >
            Refresh tasks
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <article
              key={task._id}
              className="grid gap-4 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-[140px_1fr_auto] md:items-center"
            >
              {task.imageUrl ? (
                <img
                  src={task.imageUrl}
                  alt={task.foodName}
                  className="h-28 w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-28 items-center justify-center rounded-2xl bg-paper-deep text-4xl">
                  🍱
                </div>
              )}

              <div>
                <h2 className="font-display text-3xl leading-none">
                  {task.foodName}
                </h2>

                <p className="mt-2 text-sm">
                  Category · {task.category}
                </p>

                <p className="text-sm">
                  Restaurant · {task.restaurant?.name || "Restaurant"}
                </p>

                <p className="text-sm">
                  Pickup · {task.pickupAddress}
                </p>

                <p className="text-sm">
                  Quantity · {task.quantity} {task.unit}
                </p>

                <p className="mt-1 text-sm text-ink-soft">
                  Pickup time · {task.pickupTime} · Expires · {formatDateTime(task.expiresAt)}
                </p>

                {task.description && (
                  <p className="mt-2 text-sm text-ink-soft">
                    {task.description}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleAccept(task._id)}
                disabled={acceptingId !== null}
                className="rounded-full bg-pine px-5 py-3 text-sm text-cream disabled:cursor-not-allowed disabled:opacity-50"
              >
                {acceptingId === task._id
                  ? "Accepting..."
                  : "Accept Task"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
