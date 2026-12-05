import Link from "next/link";
import { AreaChart } from "@/components/charts";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, StatCard } from "@/components/ui";
import { activity, donations, monthly, restaurantStats } from "@/lib/data";

export default function RestaurantHome() {
  const mine = donations.filter((d) => d.donor === "The Grove Hotel" || d.status !== "Expired").slice(0, 5);
  return (
    <div>
      <PageHead
        kicker="Good evening, Meera"
        title="The pass is clear. Four listings are still open."
        text="Banquet service ended at 3:40 PM. One claim is already with Open Kitchen Trust."
        action={<Link href="/restaurant/donations/new" className="rounded-full bg-persimmon px-4 py-2.5 text-sm text-cream">Add new donation</Link>}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {restaurantStats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-[2rem] border border-line bg-cream p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-3xl">Meals handed over</h2>
            <p className="text-xs text-ink-soft">Jul – Dec</p>
          </div>
          <AreaChart data={monthly} />
        </section>
        <section className="rounded-[2rem] border border-line bg-cream p-5">
          <h2 className="font-display text-3xl">Recent activity</h2>
          <ul className="mt-4 space-y-4">
            {activity.map((a) => (
              <li key={a.text} className="border-b border-line pb-3 last:border-0">
                <p className="text-xs text-ink-soft">{a.time}</p>
                <p className="text-sm">{a.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="mt-6 overflow-hidden rounded-[2rem] border border-line bg-cream">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-display text-3xl">Active donations</h2>
          <Link href="/restaurant/donations" className="text-sm underline">Manage all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="px-5 py-2 font-medium">Donation</th>
                <th className="px-3 py-2 font-medium">Quantity</th>
                <th className="px-3 py-2 font-medium">Deadline</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {mine.map((d) => (
                <tr key={d.id} className="border-t border-line">
                  <td className="px-5 py-3">
                    <Link href={`/restaurant/donations/${d.id}`} className="font-medium">{d.name}</Link>
                    <p className="text-xs text-ink-soft">{d.donor}</p>
                  </td>
                  <td className="px-3 py-3">{d.quantity}</td>
                  <td className="px-3 py-3">{d.deadlineLabel}</td>
                  <td className="px-3 py-3"><Badge>{d.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
