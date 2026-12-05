import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public-shell";
import { DonationDetail } from "@/components/donation-detail";
import { donations, getDonation } from "@/lib/data";

export function generateStaticParams() {
  return donations.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const donation = getDonation(id);
  return { title: donation?.name ?? "Donation" };
}

export default async function FoodDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const donation = getDonation(id);
  if (!donation) notFound();
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <DonationDetail donation={donation} mode="public" />
      </div>
    </PublicShell>
  );
}
