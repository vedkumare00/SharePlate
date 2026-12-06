"use client";

import { useState } from "react";
import type { Donation } from "@/lib/data";
import { categories } from "@/lib/data";
import { Button, Field, fieldClass } from "./ui";

export function DonationForm({ initial }: { initial?: Donation }) {
  const [images, setImages] = useState<string[]>(initial ? [initial.image] : []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    category: initial?.category ?? "Prepared meals",
    description: initial?.description ?? "",
    quantity: initial?.quantity ?? "",
    prepared: initial?.preparedAt ?? "",
    expiry: initial?.expiresAt ?? "",
    deadline: initial?.deadline ?? "",
    storage: initial?.storage ?? "",
    allergens: initial?.allergens.join(", ") ?? "",
    address: initial?.address ?? "The Grove Hotel, 1 Residency Road",
    instructions: initial?.instructions ?? "",
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Name the food as the receiving kitchen will see it.";
    if (!form.description.trim()) next.description = "Add a short description.";
    if (!form.quantity.trim()) next.quantity = "Quantity is required.";
    if (!form.deadline.trim()) next.deadline = "Set a collection deadline.";
    if (!form.address.trim()) next.address = "Pickup address is required.";
    if (images.length === 0) next.images = "Add at least one photo.";
    setErrors(next);
    if (Object.keys(next).length === 0) setSaved(true);
  }

  if (saved) {
    return (
      <div className="rounded-[2rem] bg-mist p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-pine">Saved in this demo</p>
        <h2 className="mt-2 font-display text-4xl">{form.name} is listed.</h2>
        <p className="mt-2 max-w-lg text-sm text-pine">
          {form.quantity} · collect by {form.deadline}. Nearby NGOs can see the photos, allergens, and pickup note.
        </p>
        <Button href="/restaurant/donations" className="mt-5">Go to donations</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2" noValidate>
      <Field label="Food name" error={errors.name}>
        <input className={fieldClass} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Banquet biryani trays" />
      </Field>
      <Field label="Food category">
        <select className={fieldClass} value={form.category} onChange={(e) => set("category", e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Food description" error={errors.description}>
        <textarea className={`${fieldClass} min-h-28`} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What was prepared, and what state it is in." />
      </Field>
      <div className="space-y-4">
        <Field label="Quantity" error={errors.quantity}>
          <input className={fieldClass} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="60 portions" />
        </Field>
        <Field label="Food images" error={errors.images} hint="JPG or PNG">
          <input
            type="file"
            accept="image/*"
            multiple
            className={fieldClass}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              files.forEach((file) => {
                const reader = new FileReader();
                reader.onload = () => setImages((prev) => [...prev, String(reader.result)]);
                reader.readAsDataURL(file);
              });
            }}
          />
          {images.length > 0 && (
            <div className="mt-2 flex gap-2">
              {images.map((src) => (
                <img key={src.slice(0, 32)} src={src} alt="" className="h-16 w-16 rounded-xl object-cover" />
              ))}
            </div>
          )}
        </Field>
      </div>
      <Field label="Preparation time">
        <input className={fieldClass} value={form.prepared} onChange={(e) => set("prepared", e.target.value)} placeholder="Today, 12:20 PM" />
      </Field>
      <Field label="Expiry time">
        <input className={fieldClass} value={form.expiry} onChange={(e) => set("expiry", e.target.value)} placeholder="Today, 8:00 PM" />
      </Field>
      <Field label="Collection deadline" error={errors.deadline}>
        <input className={fieldClass} value={form.deadline} onChange={(e) => set("deadline", e.target.value)} placeholder="Today, 6:30 PM" />
      </Field>
      <Field label="Allergen information" hint="Comma separated">
        <input className={fieldClass} value={form.allergens} onChange={(e) => set("allergens", e.target.value)} placeholder="Dairy, gluten, nuts" />
      </Field>
      <Field label="Storage instructions">
        <textarea className={fieldClass} value={form.storage} onChange={(e) => set("storage", e.target.value)} placeholder="Hot holding above 63°C until handover." />
      </Field>
      <Field label="Pickup address" error={errors.address}>
        <input className={fieldClass} value={form.address} onChange={(e) => set("address", e.target.value)} />
      </Field>
      <div className="lg:col-span-2">
        <Field label="Special instructions">
          <textarea className={fieldClass} value={form.instructions} onChange={(e) => set("instructions", e.target.value)} placeholder="Loading bay, who to ask for, how it is packed." />
        </Field>
      </div>
      <div className="lg:col-span-2">
        <Button type="submit">{initial ? "Save changes" : "Publish donation"}</Button>
      </div>
    </form>
  );
}
