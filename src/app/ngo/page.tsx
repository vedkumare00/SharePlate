import Link from "next/link";
import { DonationCard } from "@/components/donation-card";
import { PageHead } from "@/components/dashboard-shell";
import { StatCard } from "@/components/ui";
import { activity, donations, ngoStats } from "@/lib/data";

export default function NgoHome() {
  const nearby = donations.filter((d) => d.status === "Available" && d.distanceKm <= 5);
  return (
    <div>
      <PageHead
        kicker="Open Kitchen Trust"
        title="Seven donations are inside your usual radius."
        text="Tonight’s service at Infantry Road can take hot meals until 8:30 PM and bakery until close."
        action={<Link href="/ngo/discover" className="rounded-full bg-persimmon px-4 py-2.5 text-sm text-cream">Discover food</Link>}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ngoStats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
      <div className="mt-8 flex items-end justify-between">
        <h2 className="font-display text-4xl">Available nearby</h2>
        <Link href="/ngo/discover" className="text-sm underline">See all</Link>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {nearby.slice(0, 3).map((d) => (
          <DonationCard
            key={d.id}
            donation={d}
            href={`/ngo/donations/${d.id}`}
            action={<Link href={`/ngo/donations/${d.id}`} className="rounded-full border border-line px-4 py-2 text-sm">Claim</Link>}
          />
        ))}
      </div>
      <section className="mt-8 rounded-[2rem] border border-line bg-cream p-5">
        <h2 className="font-display text-3xl">Recent activity</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {activity.slice(0, 4).map((a) => (
            <li key={a.text} className="rounded-2xl bg-paper px-4 py-3">
              <p className="text-xs text-ink-soft">{a.time}</p>
              <p className="text-sm">{a.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
