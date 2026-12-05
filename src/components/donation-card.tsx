import Link from "next/link";
import type { Donation } from "@/lib/data";
import { Badge } from "./ui";

export function DonationCard({
  donation,
  href,
  action,
}: {
  donation: Donation;
  href: string;
  action?: React.ReactNode;
}) {
  return (
    <article className="card-hover flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-cream">
      <div className="relative h-44">
        <img src={donation.image} alt="" className="h-full w-full object-cover" />
        <div className="absolute left-3 top-3">
          <Badge>{donation.status}</Badge>
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-medium">
          {donation.distanceKm} km
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">{donation.category}</p>
        <h3 className="mt-1 font-display text-[1.65rem] leading-none">{donation.name}</h3>
        <p className="mt-2 text-sm text-ink-soft">{donation.donor} · {donation.area}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-ink-soft">Quantity</dt>
            <dd className="font-medium">{donation.quantity}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Collect by</dt>
            <dd className="font-medium">{donation.deadlineLabel}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-center gap-2">
          <Link href={href} className="rounded-full bg-pine px-4 py-2 text-sm text-cream hover:bg-pine-mid">
            View details
          </Link>
          {action}
        </div>
      </div>
    </article>
  );
}
