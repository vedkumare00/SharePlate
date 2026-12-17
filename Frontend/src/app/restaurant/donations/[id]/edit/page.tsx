"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PageHead } from "@/components/dashboard-shell";
import { DonationForm } from "@/components/donation-form";
import { Button } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import {
  isDonationExpired,
  type DonationRecord,
  type DonationSingleResponse,
} from "@/lib/donations";

export default function EditDonationPage() {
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
          : "Unable to load donation for editing.",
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
        Loading donation...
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

  const isExpired = isDonationExpired(donation.expiresAt);

  if (donation.status !== "Available" || isExpired) {
    return (
      <div>
        <PageHead
          kicker="Edit unavailable"
          title={donation.foodName}
          text={
            isExpired && donation.status === "Available"
              ? "This donation has expired and can no longer be edited."
              : `This donation is currently marked ${donation.status} and can no longer be edited.`
          }
        />
        <Button href={`/restaurant/donations/${donation._id}`} variant="pine">
          Back to details
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHead
        kicker="Edit"
        title={donation.foodName}
        text="Update the listing while it is still available."
      />
      <div className="rounded-[2rem] border border-line bg-cream p-5 md:p-8">
        <DonationForm initial={donation} />
      </div>
    </div>
  );
}
