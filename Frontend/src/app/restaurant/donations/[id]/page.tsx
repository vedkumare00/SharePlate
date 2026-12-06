import { notFound } from "next/navigation";
import { DonationDetail } from "@/components/donation-detail";
import { getDonation } from "@/lib/data";

export default async function RestaurantDonationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const donation = getDonation(id);
  if (!donation) notFound();
  return <DonationDetail donation={donation} mode="restaurant" />;
}
