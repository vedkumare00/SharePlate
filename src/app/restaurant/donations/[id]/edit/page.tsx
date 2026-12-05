import { notFound } from "next/navigation";
import { PageHead } from "@/components/dashboard-shell";
import { DonationForm } from "@/components/donation-form";
import { getDonation } from "@/lib/data";

export default async function EditDonationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const donation = getDonation(id);
  if (!donation) notFound();
  return (
    <div>
      <PageHead kicker="Edit" title={donation.name} text="Update the listing while the collection window is still open." />
      <div className="rounded-[2rem] border border-line bg-cream p-5 md:p-8">
        <DonationForm initial={donation} />
      </div>
    </div>
  );
}
