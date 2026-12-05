import { PageHead } from "@/components/dashboard-shell";
import { DonationForm } from "@/components/donation-form";

export default function NewDonationPage() {
  return (
    <div>
      <PageHead
        kicker="New donation"
        title="List what the kitchen cannot serve."
        text="Be specific about time, temperature, and allergens. NGOs decide from this page alone."
      />
      <div className="rounded-[2rem] border border-line bg-cream p-5 md:p-8">
        <DonationForm />
      </div>
    </div>
  );
}
