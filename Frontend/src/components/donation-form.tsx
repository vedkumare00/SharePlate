"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { ApiError, apiFetch } from "@/lib/api";
import {
  DONATION_CATEGORIES,
  DONATION_UNITS,
  toDateTimeLocalValue,
  type DonationRecord,
  type DonationSingleResponse,
} from "@/lib/donations";
import { Button, Field, fieldClass } from "./ui";

export function DonationForm({ initial }: { initial?: DonationRecord }) {
  const router = useRouter();
  const { user } = useAuth();
  const isEdit = Boolean(initial);

  const [imageUrl, setImageUrl] = useState<string>(initial?.imageUrl ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedDonation, setSavedDonation] = useState<DonationRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [form, setForm] = useState({
    name: initial?.foodName ?? "",
    category: initial?.category ?? DONATION_CATEGORIES[0],
    description: initial?.description ?? "",
    quantity: initial ? String(initial.quantity) : "",
    unit: initial?.unit ?? "plates",
    prepared: toDateTimeLocalValue(initial?.preparedAt),
    expiry: toDateTimeLocalValue(initial?.expiresAt),
    deadline: initial?.pickupTime ?? "",
    storage: initial?.storageInstructions ?? "",
    allergens: initial?.allergens?.join(", ") ?? "",
    address: initial?.pickupAddress ?? user?.address ?? "",
    instructions: initial?.specialInstructions ?? "",
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setApiError("");

    const next: Record<string, string> = {};
    const now = new Date();

    if (!form.name.trim()) next.name = "Food name is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    if (!form.quantity || Number(form.quantity) < 1 || !Number.isFinite(Number(form.quantity))) {
      next.quantity = "Quantity must be at least 1.";
    }
    if (!form.prepared) next.prepared = "Preparation date and time are required.";
    if (!form.expiry) next.expiry = "Expiry date and time are required.";
    if (!form.deadline.trim()) next.deadline = "Pickup time is required.";
    if (!form.address.trim()) next.address = "Pickup address is required.";

    const prepDate = form.prepared ? new Date(form.prepared) : null;
    const expDate = form.expiry ? new Date(form.expiry) : null;

    if (prepDate && !Number.isNaN(prepDate.getTime()) && prepDate > now) {
      next.prepared = "Preparation date cannot be in the future.";
    }

    if (expDate && !Number.isNaN(expDate.getTime()) && expDate <= now) {
      next.expiry = "Expiry date must be in the future.";
    }

    if (
      prepDate &&
      expDate &&
      !Number.isNaN(prepDate.getTime()) &&
      !Number.isNaN(expDate.getTime()) &&
      expDate <= prepDate
    ) {
      next.expiry = "Expiry must be after preparation.";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    void saveDonation();
  }

  async function saveDonation() {
    setLoading(true);

    try {
      const allergensList = form.allergens
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        foodName: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        quantity: Number(form.quantity),
        unit: form.unit,
        preparedAt: new Date(form.prepared).toISOString(),
        expiresAt: new Date(form.expiry).toISOString(),
        pickupAddress: form.address.trim(),
        pickupTime: form.deadline.trim(),
        allergens: allergensList,
        storageInstructions: form.storage.trim(),
        specialInstructions: form.instructions.trim(),
        imageUrl,
      };

      const path = isEdit && initial ? `/api/donations/${initial._id}` : "/api/donations";
      const method = isEdit ? "PATCH" : "POST";

      const result = await apiFetch<DonationSingleResponse>(path, {
        method,
        body: JSON.stringify(payload),
      });

      if (result.success && result.donation) {
        setSavedDonation(result.donation);
        router.refresh();
      } else {
        setApiError(result.message || "Could not save donation.");
      }
    } catch (error) {
      setApiError(
        error instanceof ApiError
          ? error.message
          : "Something went wrong while saving your donation.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (savedDonation) {
    return (
      <div className="rounded-[2rem] bg-mist p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-pine">
          {isEdit ? "Donation updated successfully" : "Donation published successfully"}
        </p>
        <h2 className="mt-2 font-display text-4xl">
          {savedDonation.foodName} is {isEdit ? "updated" : "listed"}.
        </h2>
        <p className="mt-2 max-w-lg text-sm text-pine">
          {savedDonation.quantity} {savedDonation.unit} · pickup window: {savedDonation.pickupTime}.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button href="/restaurant/donations">Go to donations</Button>
          <Button href={`/restaurant/donations/${savedDonation._id}`} variant="pine">
            View details
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2" noValidate>
      <Field label="Food name" error={errors.name}>
        <input
          className={fieldClass}
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Banquet biryani trays"
        />
      </Field>

      <Field label="Food category">
        <select
          className={fieldClass}
          value={form.category}
          onChange={(e) => set("category", e.target.value)}
        >
          {DONATION_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Food description" error={errors.description}>
        <textarea
          className={`${fieldClass} min-h-28`}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Describe the food and its condition."
        />
      </Field>

      <div className="space-y-4">
        <Field label="Quantity" error={errors.quantity}>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              className={fieldClass}
              value={form.quantity}
              onChange={(e) => set("quantity", e.target.value)}
              placeholder="60"
            />
            <select
              className={fieldClass}
              value={form.unit}
              onChange={(e) => set("unit", e.target.value)}
            >
              {DONATION_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </Field>

        <Field label="Food image" hint="Optional · JPG, PNG, or WEBP under 2 MB">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={fieldClass}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              if (file.size > 2 * 1024 * 1024) {
                setApiError("Please choose an image smaller than 2 MB.");
                e.target.value = "";
                return;
              }

              const reader = new FileReader();
              reader.onload = () => {
                setImageUrl(String(reader.result));
                setApiError("");
              };
              reader.readAsDataURL(file);
            }}
          />

          {imageUrl && (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Donation preview"
                className="h-20 w-20 rounded-xl border border-line object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="text-xs text-danger underline"
              >
                Remove image
              </button>
            </div>
          )}
        </Field>
      </div>

      <Field label="Preparation date and time" error={errors.prepared}>
        <input
          type="datetime-local"
          className={fieldClass}
          value={form.prepared}
          onChange={(e) => set("prepared", e.target.value)}
        />
      </Field>

      <Field label="Expiry date and time" error={errors.expiry}>
        <input
          type="datetime-local"
          className={fieldClass}
          value={form.expiry}
          onChange={(e) => set("expiry", e.target.value)}
        />
      </Field>

      <Field label="Collection / pickup time" error={errors.deadline}>
        <input
          className={fieldClass}
          value={form.deadline}
          onChange={(e) => set("deadline", e.target.value)}
          placeholder="Today, 6:30 PM"
        />
      </Field>

      <Field label="Allergen information" hint="Comma separated">
        <input
          className={fieldClass}
          value={form.allergens}
          onChange={(e) => set("allergens", e.target.value)}
          placeholder="Dairy, gluten, nuts"
        />
      </Field>

      <Field label="Storage instructions">
        <textarea
          className={fieldClass}
          value={form.storage}
          onChange={(e) => set("storage", e.target.value)}
          placeholder="Keep refrigerated at 0–4°C."
        />
      </Field>

      <Field label="Pickup address" error={errors.address}>
        <input
          className={fieldClass}
          value={form.address}
          onChange={(e) => set("address", e.target.value)}
          placeholder="Enter restaurant pickup address"
        />
      </Field>

      <div className="lg:col-span-2">
        <Field label="Special instructions">
          <textarea
            className={fieldClass}
            value={form.instructions}
            onChange={(e) => set("instructions", e.target.value)}
            placeholder="Loading bay, contact person, packing instructions."
          />
        </Field>
      </div>

      {apiError && (
        <p role="alert" className="text-sm text-danger lg:col-span-2">
          {apiError}
        </p>
      )}

      <div className="flex flex-wrap gap-2 lg:col-span-2">
        <Button type="submit" disabled={loading}>
          {loading
            ? isEdit
              ? "Saving changes..."
              : "Publishing..."
            : isEdit
              ? "Save changes"
              : "Publish donation"}
        </Button>
        {isEdit && initial && (
          <Button href={`/restaurant/donations/${initial._id}`} variant="ghost">
            Back to details
          </Button>
        )}
      </div>
    </form>
  );
}
