
"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHead } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";

interface VolunteerTask {
  _id: string;
  foodName: string;
  category: string;
  quantity: number;
  unit: string;
  pickupAddress: string;
  pickupTime: string;
  status: string;
  deliveredAt: string | null;
  restaurant?: {
    name: string;
    address: string;
  };
  acceptedBy?: {
    name: string;
    address: string;
  };
}

interface MyTasksResponse {
  success: boolean;
  count: number;
  tasks: VolunteerTask[];
}

export default function HistoryPage() {
  const [deliveries, setDeliveries] = useState<VolunteerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch<MyTasksResponse>(
        "/api/donations/volunteer/my-tasks"
      );

      const completed = (response.tasks || []).filter(
        (task) => task.status === "Delivered"
      );

      setDeliveries(completed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load delivery history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const formatDate = (date: string | null) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      <PageHead
        kicker="Completed deliveries"
        title="Routes you already closed."
      />

      {error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-[2rem] border border-line bg-cream p-8 text-center">
          Loading delivery history...
        </div>
      ) : deliveries.length === 0 ? (
        <div className="rounded-[2rem] border border-line bg-cream p-8 text-center">
          <h2 className="font-display text-2xl">
            No completed deliveries yet
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            Your successfully delivered food donations will appear here.
          </p>

          <button
            onClick={fetchHistory}
            className="mt-4 rounded-full bg-pine px-5 py-2 text-sm text-cream"
          >
            Refresh history
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[2rem] border border-line bg-cream">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="px-5 py-3 font-medium">Ref</th>
                <th className="px-3 py-3 font-medium">Delivery</th>
                <th className="px-3 py-3 font-medium">Restaurant</th>
                <th className="px-3 py-3 font-medium">Route</th>
                <th className="px-3 py-3 font-medium">Delivered on</th>
                <th className="px-5 py-3 font-medium">Quantity</th>
              </tr>
            </thead>

            <tbody>
              {deliveries.map((delivery) => (
                <tr key={delivery._id} className="border-t border-line">
                  <td className="px-5 py-3">
                    {delivery._id.slice(-6).toUpperCase()}
                  </td>

                  <td className="px-3 py-3 font-medium">
                    {delivery.foodName}
                  </td>

                  <td className="px-3 py-3">
                    {delivery.restaurant?.name || "Restaurant"}
                  </td>

                  <td className="px-3 py-3">
                    {delivery.pickupAddress}
                    <span className="block text-xs text-ink-soft">
                      → {delivery.acceptedBy?.address || "NGO"}
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    {formatDate(delivery.deliveredAt)}
                  </td>

                  <td className="px-5 py-3">
                    {delivery.quantity} {delivery.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
