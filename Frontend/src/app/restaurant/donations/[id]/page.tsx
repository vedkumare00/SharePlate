"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { LiveDonationDetail } from "@/components/live-donation-detail";
import { Button } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import type { DonationRecord, DonationSingleResponse } from "@/lib/donations";

export default function RestaurantDonationPage() {
  const { id } = useParams<{ id: string }>();
  const [donation, setDonation] = useState<DonationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDonation = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<DonationSingleResponse>(`/api/donations/${id}`);
      setDonation(res.donation);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to load donation details.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDonation();
  }, [loadDonation]);

  if (loading) {
    return (
      <div className="rounded-[2rem] border border-line bg-cream p-8 text-sm text-ink-soft">
        Loading donation details...
      </div>
    );
  }

  if (error || !donation) {
    return (
      <div className="rounded-[2rem] border border-line bg-cream p-8">
        <p className="text-sm text-danger">
          {error || "Donation could not be found."}
        </p>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={loadDonation}>
            Retry
          </Button>
          <Button href="/restaurant/donations" variant="ghost">
            Back to donations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <LiveDonationDetail
      donation={donation}
      mode="restaurant"
      onUpdated={setDonation}
    />
  );
}
