import Link from "next/link";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, StatCard } from "@/components/ui";
import { NeighborhoodMap } from "@/components/map";
import { donations, volunteerStats, volunteerTasks } from "@/lib/data";

const order = ["Assigned", "Accepted", "Picked Up", "Delivered"];

export default function VolunteerHome() {
  const pins = volunteerTasks
    .map((t) => donations.find((d) => d.id === t.donationId))
    .filter((d) => d !== undefined);
  return (
    <div>
      <PageHead
        kicker="Saturday evening"
        title="Two pickups still need you."
        text="Accept a task before you ride. The kitchen sees the change immediately."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {volunteerStats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <section className="space-y-3">
          <h2 className="font-display text-3xl">Assigned pickups</h2>
          {volunteerTasks.map((task) => (
            <Link key={task.id} href={`/volunteer/tasks/${task.id}`} className="block rounded-[2rem] border border-line bg-cream p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">{donations.find((d) => d.id === task.donationId)?.name}</p>
                <Badge>{task.status}</Badge>
              </div>
              <div className="mt-3 flex gap-1">
                {order.map((step) => (
                  <span key={step} className={`h-1.5 flex-1 rounded-full ${order.indexOf(step) <= order.indexOf(task.status) ? "bg-pine" : "bg-paper-deep"}`} />
                ))}
              </div>
              <p className="mt-3 text-sm text-ink-soft">{task.pickup}</p>
              <p className="text-sm">→ {task.drop}</p>
              <p className="mt-1 text-xs text-ink-soft">{task.window}</p>
            </Link>
          ))}
        </section>
        <section>
          <h2 className="mb-3 font-display text-3xl">Route preview</h2>
          <NeighborhoodMap donations={pins} />
        </section>
      </div>
    </div>
  );
}
