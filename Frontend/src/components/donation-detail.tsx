"use client";

import { useState } from "react";
import Link from "next/link";
import type { Donation } from "@/lib/data";
import { Badge, Button, Modal, Toast } from "./ui";

export function DonationDetail({
  donation,
  mode,
}: {
  donation: Donation;
  mode: "public" | "ngo" | "restaurant";
}) {
  const [photo, setPhoto] = useState(0);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [claimed, setClaimed] = useState(donation.status !== "Available");

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <img src={donation.gallery[photo] ?? donation.image} alt={donation.name} className="h-[420px] w-full rounded-[2rem] object-cover" />
        <div className="mt-3 flex gap-2">
          {donation.gallery.map((src, i) => (
            <button key={src} onClick={() => setPhoto(i)} className={`h-16 w-20 overflow-hidden rounded-2xl border-2 ${photo === i ? "border-pine" : "border-transparent"}`}>
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <Badge>{claimed && donation.status === "Available" ? "Claimed" : donation.status}</Badge>
        <h1 className="display mt-3 text-5xl">{donation.name}</h1>
        <p className="mt-3 text-ink-soft">{donation.description}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          {[
            ["Quantity", donation.quantity],
            ["Category", donation.category],
            ["Prepared", donation.preparedAt],
            ["Expiry", donation.expiresAt],
            ["Collect by", donation.deadline],
            ["Holding", donation.temperature],
            ["Distance", `${donation.distanceKm} km`],
            ["Area", donation.area],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-ink-soft">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 rounded-3xl bg-paper-deep p-4 text-sm">
          <p className="font-medium">Donor · {donation.donor}</p>
          <p className="text-ink-soft">{donation.donorType} · {donation.donorContact}</p>
          <p className="mt-2">{donation.address}</p>
          <p className="mt-2 text-ink-soft">{donation.instructions}</p>
        </div>
        <div className="mt-4 text-sm">
          <p className="font-medium">Storage</p>
          <p className="text-ink-soft">{donation.storage}</p>
          <p className="mt-3 font-medium">Allergens</p>
          <p className="text-ink-soft">{donation.allergens.length ? donation.allergens.join(", ") : "None declared"}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {mode === "public" && (
            <Button href="/login">Log in to claim</Button>
          )}
          {mode === "ngo" && donation.status === "Available" && !claimed && (
            <Button onClick={() => setOpen(true)}>Claim food</Button>
          )}
          {mode === "ngo" && (claimed || donation.status !== "Available") && (
            <Button href="/ngo/tracking" variant="pine">Track this donation</Button>
          )}
          {mode === "restaurant" && (
            <>
              <Button href={`/restaurant/donations/${donation.id}/edit`} variant="pine">Edit donation</Button>
              <Button variant="danger" onClick={() => setToast("Donation cancelled. NGOs will see it as withdrawn.")}>Cancel</Button>
            </>
          )}
          <Link href={mode === "public" ? "/food" : mode === "ngo" ? "/ngo/discover" : "/restaurant/donations"} className="rounded-full px-4 py-2 text-sm hover:bg-ink/5">
            Back
          </Link>
        </div>
      </div>
      <Modal open={open} title="Claim this donation?" onClose={() => setOpen(false)}>
        <p className="text-sm text-ink-soft">
          Open Kitchen Trust will be recorded as the receiver for {donation.quantity} of {donation.name}. Collect by {donation.deadline}.
        </p>
        <div className="mt-5 flex gap-2">
          <Button
            onClick={() => {
              setClaimed(true);
              setOpen(false);
              setToast("Claim sent. The kitchen and volunteer desk can see it now.");
            }}
          >
            Confirm claim
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>Not now</Button>
        </div>
      </Modal>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
