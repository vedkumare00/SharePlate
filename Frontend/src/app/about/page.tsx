import type { Metadata } from "next";
import { PublicShell } from "@/components/public-shell";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">About SharePlate</p>
        <h1 className="display mt-3 max-w-4xl text-5xl sm:text-6xl">A quieter kind of logistics for food that still has a meal left in it.</h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <img
            src="https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1600&q=80"
            alt="A long dining table"
            className="h-80 w-full rounded-[2rem] object-cover lg:col-span-7"
          />
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl">Mission</h2>
            <p className="mt-3 text-ink-soft">
              Make surplus redistribution ordinary. A hotel, a bakery, or a supermarket should be able to hand good food to a nearby organisation without a chain of phone calls and a guess about food safety.
            </p>
            <h2 className="mt-8 font-display text-3xl">Vision</h2>
            <p className="mt-3 text-ink-soft">
              Every city kitchen treats an unsold tray as a scheduled handover — timed, documented, and delivered while it is still food.
            </p>
          </div>
        </div>

        <section className="mt-16 grid gap-6 lg:grid-cols-3">
          <div className="rounded-[2rem] bg-pine p-6 text-cream lg:col-span-1">
            <p className="text-xs uppercase tracking-[0.16em] text-cream/50">The problem</p>
            <h2 className="mt-4 font-display text-4xl leading-none">Good food leaves service with nowhere to go.</h2>
          </div>
          <div className="rounded-[2rem] border border-line bg-cream p-6 lg:col-span-2">
            <p className="text-ink-soft leading-relaxed">
              Around a third of food produced for people is lost or wasted along the chain from farm to kitchen. In restaurants and hotels the waste is concentrated and predictable: buffet close, cancelled banquets, the pastry case at 8pm. The food is still safe for a short window. The missing piece is a trusted way to match it with a kitchen that can serve it tonight, and a person who can move it.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ["1/3", "of food produced is lost or wasted globally"],
                ["Hours", "not days, before prepared food must move"],
                ["Trust", "allergens, temperature, and a named receiver"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-3xl">{n}</p>
                  <p className="mt-1 text-sm text-ink-soft">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-2">
          <div className="rounded-[2rem] bg-paper-deep p-6">
            <h2 className="font-display text-3xl">The SharePlate solution</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Donors publish a structured donation. NGOs claim against a real deadline and distance. Volunteers accept a route with pickup instructions and a delivery contact. Every status change is visible to the other two parties. Nothing here depends on a group chat that goes quiet at 9pm.
            </p>
          </div>
          <div className="rounded-[2rem] border border-line bg-cream p-6">
            <h2 className="font-display text-3xl">Social impact</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Community kitchens stretch tight budgets. Hotels reduce avoidable waste with a record they can show. Volunteers spend their hour on the road, not on coordination. The pilot measures meals delivered, not meals merely “offered”.
            </p>
          </div>
        </section>

        <section className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            ["48,260", "meals marked delivered"],
            ["18.4 t", "diverted this quarter"],
            ["64", "verified NGO kitchens"],
            ["186", "donor businesses"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-3xl border border-line bg-cream p-5">
              <p className="font-display text-4xl leading-none">{n}</p>
              <p className="mt-2 text-sm text-ink-soft">{l}</p>
            </div>
          ))}
        </section>
      </article>
    </PublicShell>
  );
}
