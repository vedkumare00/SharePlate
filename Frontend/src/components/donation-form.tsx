
"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button, Field, fieldClass } from "./ui";

const foodCategories = [
  "Cooked Food",
  "Bakery",
  "Fruits",
  "Vegetables",
  "Packaged Food",
  "Other",
];

const units = ["kg", "grams", "litres", "packets", "plates"];

export function DonationForm() {
  const [images, setImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Cooked Food",
    description: "",
    quantity: "",
    unit: "plates",
    prepared: "",
    expiry: "",
    deadline: "",
    storage: "",
    allergens: "",
    address: "",
    instructions: "",
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setApiError("");

    const next: Record<string, string> = {};

    if (!form.name.trim()) next.name = "Food name is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    if (!form.quantity || Number(form.quantity) <= 0) {
      next.quantity = "Enter a valid quantity.";
    }
    if (!form.prepared) next.prepared = "Preparation date and time are required.";
    if (!form.expiry) next.expiry = "Expiry date and time are required.";
    if (!form.deadline.trim()) next.deadline = "Pickup time is required.";
    if (!form.address.trim()) next.address = "Pickup address is required.";

    if (
      form.prepared &&
      form.expiry &&
      new Date(form.expiry) <= new Date(form.prepared)
    ) {
      next.expiry = "Expiry must be after preparation.";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) return;

    void createDonation();
  }

  async function createDonation() {
    setLoading(true);

    try {
      const result = await apiFetch<{
        success: boolean;
        message: string;
        donation: unknown;
      }>("/api/donations", {
        method: "POST",
        body: JSON.stringify({
          foodName: form.name.trim(),
          category: form.category,
          description: form.description.trim(),
          quantity: Number(form.quantity),
          unit: form.unit,
          preparedAt: new Date(form.prepared).toISOString(),
          expiresAt: new Date(form.expiry).toISOString(),
          pickupAddress: form.address.trim(),
          pickupTime: form.deadline.trim(),
          imageUrl: images[0] || "",
        }),
      });

      if (result.success) {
        setSaved(true);
      } else {
        setApiError(result.message || "Could not create donation.");
      }
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Something went wrong while publishing."
      );
    } finally {
      setLoading(false);
    }
  }

  if (saved) {
    return (
      <div className="rounded-[2rem] bg-mist p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-pine">
          Donation published successfully
        </p>
        <h2 className="mt-2 font-display text-4xl">
          {form.name} is listed!
        </h2>
        <p className="mt-2 max-w-lg text-sm text-pine">
          Your donation has been submitted to SharePlate. NGOs can now view
          it if they are logged in.
        </p>
        <Button href="/restaurant/donations" className="mt-5">
          Go to donations
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 lg:grid-cols-2"
      noValidate
    >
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
          {foodCategories.map((category) => (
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
              {units.map((unit) => (
                <option key={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </Field>

        <Field label="Food image" hint="Choose one JPG or PNG image">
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
                setImages([String(reader.result)]);
                setApiError("");
              };
              reader.readAsDataURL(file);
            }}
          />

          {images.length > 0 && (
            <img
              src={images[0]}
              alt="Donation preview"
              className="mt-2 h-24 w-24 rounded-xl object-cover"
            />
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
        <p className="text-sm text-red-600 lg:col-span-2">
          {apiError}
        </p>
      )}

      <div className="lg:col-span-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Publishing..." : "Publish donation"}
        </Button>
      </div>
    </form>
  );
}
