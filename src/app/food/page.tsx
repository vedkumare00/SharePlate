import type { Metadata } from "next";
import { PublicShell } from "@/components/public-shell";
import { FoodBrowser } from "./food-browser";

export const metadata: Metadata = { title: "Available food" };

export default function FoodPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">Discovery</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">What can be collected tonight.</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Listings carry quantity, a collection deadline, and the kitchen that packed them. Claim from an NGO workspace once you know you can receive it.
        </p>
        <div className="mt-8">
          <FoodBrowser />
        </div>
      </div>
    </PublicShell>
  );
}
