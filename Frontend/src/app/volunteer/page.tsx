
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { isDonationBlockedByExpiry } from "@/lib/donations";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, StatCard } from "@/components/ui";
import { NeighborhoodMap } from "@/components/map";
import type { Donation } from "@/lib/data";

type Person = string | {
  _id?: string;
  name?: string;
  address?: string;
  phone?: string;
};

type VolunteerTask = {
  _id: string;
  foodName: string;
  category: string;
  description?: string;
  quantity: number;
  unit: string;
  pickupAddress: string;
  pickupTime?: string;
  status: "Assigned" | "Collected" | "Delivered";
  restaurant?: Person;
  acceptedBy?: Person;
  assignedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  expiresAt?: string;
  imageUrl?: string;
};

type TasksResponse = {
  success: boolean;
  tasks: VolunteerTask[];
};

function getPersonName(person?: Person) {
  if (!person) return "Not available";
  return typeof person === "string" ? person : person.name || "Not available";
}

function getPersonAddress(person?: Person) {
  if (!person || typeof person === "string") return "Address not available";
  return person.address || "Address not available";
}

function formatDate(date?: string) {
  if (!date) return "Not available";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function toMapDonation(task: VolunteerTask): Donation {
  const restaurant = getPersonName(task.restaurant);

  return {
    id: task._id,
    name: task.foodName,
    category: task.category,
    description: task.description || "",
    quantity: `${task.quantity} ${task.unit}`,
    servings: task.quantity,
    image: task.imageUrl || "",
    gallery: task.imageUrl ? [task.imageUrl] : [],
    preparedAt: formatDate(task.assignedAt),
    expiresAt: formatDate(task.expiresAt),
    deadline: formatDate(task.expiresAt),
    deadlineLabel: "Assigned delivery",
    storage: "Follow the restaurant's food storage instructions.",
    allergens: [],
    address: task.pickupAddress,
    area: task.pickupAddress,
    distanceKm: 0,
    donor: restaurant,
    donorType: "Restaurant",
    donorContact: "Restaurant contact",
    instructions: task.description || "",
    status: task.status === "Delivered" ? "Completed" : "Claimed",
    temperature: "Not specified",
  };
}

export default function VolunteerHome() {
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch<TasksResponse>(
        "/api/donations/volunteer/my-tasks"
      );

      setTasks(response.tasks || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your assignments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const assigned = tasks.filter((task) => task.status === "Assigned").length;
  const inProgress = tasks.filter((task) => task.status === "Collected").length;
  const delivered = tasks.filter((task) => task.status === "Delivered").length;

  const stats = [
    { label: "Assigned", value: String(assigned), hint: "Waiting for pickup" },
    { label: "In progress", value: String(inProgress), hint: "Food collected" },
    { label: "Delivered", value: String(delivered), hint: "Successfully handed over" },
    { label: "Total tasks", value: String(tasks.length), hint: "Your assignments" },
  ];

  const pins = tasks.map(toMapDonation);

  return (
    <div>
      <PageHead
        kicker="Volunteer dashboard"
        title="Your delivery assignments."
        text="Track your pickups and deliveries in one place."
      />

      <div className="mb-5 flex justify-end">
        <button
          onClick={loadTasks}
          disabled={loading}
          className="rounded-full border border-line bg-cream px-5 py-2 text-sm font-medium hover:border-ink/30 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh dashboard"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {error && (
        <div className="mt-5 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <section className="space-y-3">
          <h2 className="font-display text-3xl">Your assignments</h2>

          {loading ? (
            <p className="rounded-2xl bg-cream p-5 text-sm text-ink-soft">
              Loading your assignments...
            </p>
          ) : tasks.length === 0 ? (
            <div className="rounded-[2rem] border border-line bg-cream p-6">
              <h3 className="font-medium">No assignments yet</h3>
              <p className="mt-2 text-sm text-ink-soft">
                When an NGO accepts a donation and you accept its delivery task,
                it will appear here.
              </p>
              <Link
                href="/volunteer/available"
                className="mt-4 inline-block rounded-full bg-pine px-5 py-2 text-sm text-cream"
              >
                Find available tasks
              </Link>
            </div>
          ) : (
            tasks.map((task) => {
              const statusLabel =
                task.status === "Collected" ? "Picked Up" : task.status;
              const expiredBeforePickup = isDonationBlockedByExpiry(task);

              return (
                <Link
                  key={task._id}
                  href={`/volunteer/tasks/${task._id}`}
                  className="block rounded-[2rem] border border-line bg-cream p-4 transition hover:border-ink/30"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{task.foodName}</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge>{statusLabel}</Badge>
                      {expiredBeforePickup && <Badge>Expired</Badge>}
                    </div>
                  </div>

                  <div className="mt-3 flex gap-1">
                    {["Assigned", "Picked Up", "Delivered"].map((step, index) => {
                      const currentIndex =
                        task.status === "Assigned"
                          ? 0
                          : task.status === "Collected"
                            ? 1
                            : 2;

                      return (
                        <span
                          key={step}
                          className={`h-1.5 flex-1 rounded-full ${
                            index <= currentIndex ? "bg-pine" : "bg-paper-deep"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <p className="mt-3 text-sm text-ink-soft">
                    Pickup: {task.pickupAddress}
                  </p>
                  <p className="text-sm">
                    Delivery: {getPersonAddress(task.acceptedBy)}
                  </p>
                  <p className="mt-2 text-xs text-ink-soft">
                    Restaurant: {getPersonName(task.restaurant)}
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    Quantity: {task.quantity} {task.unit} · Expires:{" "}
                    {formatDate(task.expiresAt)}
                  </p>
                  {expiredBeforePickup && (
                    <p className="mt-1 text-xs font-medium text-danger">
                      Expired before pickup — pickup disabled
                    </p>
                  )}
                </Link>
              );
            })
          )}
        </section>

        <section>
          <h2 className="mb-3 font-display text-3xl">Route preview</h2>
          {pins.length > 0 ? (
            <NeighborhoodMap donations={pins} />
          ) : (
            <div className="flex min-h-[250px] items-center justify-center rounded-[2rem] border border-line bg-cream p-6 text-center text-sm text-ink-soft">
              Your assigned delivery locations will appear here.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
