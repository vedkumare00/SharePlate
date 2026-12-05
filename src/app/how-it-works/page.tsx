import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = { title: "How it works" };

const flows = [
  {
    role: "Restaurants and food donors",
    href: "/register/restaurant",
    cta: "Register a kitchen",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80",
    steps: [
      ["Create the kitchen profile", "Trade name, pickup address, and a contact who is actually on the pass."],
      ["Publish a donation", "Name, category, quantity, photos, prep time, expiry, allergens, and storage."],
      ["Set the collection deadline", "The listing closes itself. Expired food is recorded, not left open."],
      ["Confirm the handover", "See the NGO, the volunteer, and the completed status on the same donation."],
    ],
  },
  {
    role: "NGOs",
    href: "/register/ngo",
    cta: "Register an NGO",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
    steps: [
      ["Get verified", "Tell us who you serve and upload the documents the admin team reviews."],
      ["Discover nearby food", "Filter by distance, category, and how long the window stays open."],
      ["Claim with intent", "Confirm you can collect or receive before the deadline, and in the quantity you can use."],
      ["Track until it arrives", "Pending, approved, pickup scheduled, then completed — with history kept."],
    ],
  },
  {
    role: "Volunteers and collectors",
    href: "/register/volunteer",
    cta: "Join as a volunteer",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
    steps: [
      ["See open assignments", "Pickup, drop, and the time window before you accept."],
      ["Accept the task", "Status moves from assigned to accepted so both kitchens know you are coming."],
      ["Collect with instructions", "Dock, contact, temperature, and how the food is packed."],
      ["Mark it delivered", "The receiver confirms. The donation closes for everyone."],
    ],
  },
];

export default function HowPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">How it works</p>
        <h1 className="display mt-3 max-w-3xl text-5xl sm:text-6xl">A different path for each person who touches the food.</h1>
        <p className="mt-4 max-w-2xl text-ink-soft">
          Donors, NGOs, and volunteers do not share one generic checklist. Each workflow matches the decision they actually make.
        </p>
        <div className="mt-12 space-y-16">
          {flows.map((flow, index) => (
            <section key={flow.role} className="grid items-center gap-8 lg:grid-cols-2">
              <img
                src={flow.image}
                alt=""
                className={`h-80 w-full rounded-[2rem] object-cover ${index === 1 ? "lg:order-2" : ""}`}
              />
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-persimmon">0{index + 1}</p>
                <h2 className="mt-2 font-display text-4xl leading-none">{flow.role}</h2>
                <ol className="mt-6 space-y-4">
                  {flow.steps.map(([title, text], i) => (
                    <li key={title} className="grid grid-cols-[auto_1fr] gap-4">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper-deep text-sm">{i + 1}</span>
                      <div>
                        <p className="font-medium">{title}</p>
                        <p className="text-sm text-ink-soft">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link href={flow.href} className="mt-6 inline-block rounded-full bg-ink px-4 py-2 text-sm text-cream">
                  {flow.cta}
                </Link>
              </div>
            </section>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
