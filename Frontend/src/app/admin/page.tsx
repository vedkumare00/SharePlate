import Link from "next/link";
import { AreaChart, Bars } from "@/components/charts";
import { PageHead } from "@/components/dashboard-shell";
import { StatCard } from "@/components/ui";
import { activity, adminStats, monthly } from "@/lib/data";

export default function AdminHome() {
  return (
    <div>
      <PageHead
        kicker="Platform"
        title="The pilot is busy, and the queue is short."
        text="Six organisations are waiting on verification. One temperature report is still open."
        action={<Link href="/admin/verification" className="rounded-full bg-persimmon px-4 py-2.5 text-sm text-cream">Review queue</Link>}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {adminStats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-[2rem] border border-line bg-cream p-5">
          <h2 className="font-display text-3xl">Meals rescued</h2>
          <AreaChart data={monthly} />
        </section>
        <section className="rounded-[2rem] border border-line bg-cream p-5">
          <h2 className="font-display text-3xl">Donations by type</h2>
          <div className="mt-5">
            <Bars
              items={[
                { label: "Prepared meals", value: 126 },
                { label: "Bakery", value: 84 },
                { label: "Produce", value: 61 },
                { label: "Packaged", value: 22 },
              ]}
            />
          </div>
        </section>
      </div>
      <section className="mt-6 rounded-[2rem] border border-line bg-cream p-5">
        <h2 className="font-display text-3xl">Recent platform activity</h2>
        <ul className="mt-4 divide-y divide-line">
          {activity.map((a) => (
            <li key={a.text} className="flex gap-4 py-3 text-sm">
              <span className="w-20 shrink-0 text-ink-soft">{a.time}</span>
              <span>{a.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
