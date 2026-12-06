"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { getDonation, volunteerTasks } from "@/lib/data";
import { Badge, Button, Toast } from "@/components/ui";
import { NeighborhoodMap } from "@/components/map";

const steps = ["Assigned", "Accepted", "Picked Up", "Delivered"] as const;

export default function TaskPage() {
  const { id } = useParams<{ id: string }>();
  const task = volunteerTasks.find((t) => t.id === id);
  const donation = task ? getDonation(task.donationId) : undefined;
  const start = task ? steps.indexOf(task.status) : 0;
  const [index, setIndex] = useState(start);
  const [toast, setToast] = useState<string | null>(null);
  const status = steps[Math.max(index, 0)];
  const pins = useMemo(() => (donation ? [donation] : []), [donation]);

  if (!task || !donation) {
    return <p>This assignment is not on today’s board.</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
      <div>
        <Badge>{status}</Badge>
        <h1 className="display mt-3 text-5xl">{donation.name}</h1>
        <p className="mt-2 text-ink-soft">{task.window}</p>
        <ol className="mt-6 grid grid-cols-4 gap-2 text-center text-xs">
          {steps.map((step, i) => (
            <li key={step} className={`rounded-2xl px-2 py-3 ${i <= index ? "bg-pine text-cream" : "bg-cream border border-line"}`}>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl bg-cream p-4 border border-line">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">Pickup</p>
            <p className="mt-2 font-medium">{task.pickup}</p>
            <p className="mt-1 text-sm text-ink-soft">{task.contact}</p>
          </div>
          <div className="rounded-3xl bg-cream p-4 border border-line">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">Delivery</p>
            <p className="mt-2 font-medium">{task.drop}</p>
            <p className="mt-1 text-sm text-ink-soft">{task.receiver}</p>
          </div>
        </div>
        <div className="mt-4 rounded-3xl bg-paper-deep p-4 text-sm">
          <p className="font-medium">Pickup instructions</p>
          <p className="mt-1 text-ink-soft">{task.notes}</p>
          <p className="mt-3">{donation.storage}</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {index < steps.length - 1 && (
            <Button
              onClick={() => {
                const next = index + 1;
                setIndex(next);
                setToast(`Status updated to ${steps[next]}. Both kitchens can see it.`);
              }}
            >
              Mark {steps[index + 1]}
            </Button>
          )}
          {index === 0 && (
            <Button variant="danger" onClick={() => setToast("Assignment declined. It returns to the open board.")}>
              Decline
            </Button>
          )}
        </div>
      </div>
      <NeighborhoodMap donations={pins} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
