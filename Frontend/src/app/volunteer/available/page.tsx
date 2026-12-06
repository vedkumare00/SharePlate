import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { donations } from "@/lib/data";

const open = [
  { donationId: "sandwiches-copperleaf", window: "Today, 5:00–5:40 PM", drop: "Open Kitchen Trust, Infantry Road" },
  { donationId: "produce-greenbasket", window: "Tomorrow, 9:30–10:30 AM", drop: "Harborlight Shelter, Shantinagar" },
  { donationId: "thali-evening", window: "Today, 8:00–8:40 PM", drop: "Second Serving Collective, Austin Town" },
];

export default function AvailablePage() {
  return (
    <div>
      <PageHead kicker="Open board" title="Assignments you can still take." text="Accepting one adds it to Today and tells the donor a collector is committed." />
      <div className="space-y-3">
        {open.map((item) => {
          const d = donations.find((x) => x.id === item.donationId)!;
          return (
            <article key={item.donationId} className="grid gap-4 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-[140px_1fr_auto] md:items-center">
              <img src={d.image} alt="" className="h-28 w-full rounded-2xl object-cover" />
              <div>
                <h2 className="font-display text-3xl leading-none">{d.name}</h2>
                <p className="mt-2 text-sm">Pickup · {d.address}</p>
                <p className="text-sm">Drop · {item.drop}</p>
                <p className="mt-1 text-sm text-ink-soft">{item.window} · {d.quantity} · {d.temperature}</p>
              </div>
              <Link href="/volunteer" className="rounded-full bg-pine px-4 py-2 text-center text-sm text-cream">Accept on Today</Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
