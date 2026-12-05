import Link from "next/link";
import { PublicShell } from "@/components/public-shell";
import { DonationCard } from "@/components/donation-card";
import { donations, partners, testimonials } from "@/lib/data";

const steps = [
  {
    n: "01",
    title: "List what you cannot serve",
    text: "A kitchen publishes the surplus after service: quantity, allergens, storage, and the last safe collection time.",
    tone: "bg-pine text-cream",
  },
  {
    n: "02",
    title: "A nearby NGO claims it",
    text: "Verified organisations see what is actually within reach and claim a donation before the window closes.",
    tone: "bg-cream text-ink border border-line",
  },
  {
    n: "03",
    title: "A volunteer closes the loop",
    text: "Collectors get the dock notes, the route, and the receiver. Status moves from assigned to delivered.",
    tone: "bg-[#f8e3d4] text-ink",
  },
];

export default function HomePage() {
  const featured = donations.filter((d) => d.status === "Available").slice(0, 3);
  return (
    <PublicShell>
      <section className="grain">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="rise lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.18em] text-pine-mid">Food redistribution · Bengaluru</p>
            <h1 className="display mt-4 text-5xl sm:text-6xl lg:text-[4.6rem]">
              Surplus food, claimed before it cools.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Restaurants, hotels, bakeries, and grocers list what they cannot serve. Nearby NGOs claim it. Volunteers collect and deliver — with deadlines, storage notes, and a clear handover.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register/restaurant" className="rounded-full bg-persimmon px-6 py-3 text-center text-sm font-medium text-cream hover:bg-persimmon-deep">
                Donate surplus food
              </Link>
              <Link href="/register/ngo" className="rounded-full border border-line bg-cream px-6 py-3 text-center text-sm font-medium hover:border-ink/30">
                Join as an NGO
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-3 text-sm text-ink-soft">
              <div className="flex -space-x-2">
                {["MK", "FN", "KM"].map((i) => (
                  <span key={i} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-paper bg-pine text-[10px] text-cream">
                    {i}
                  </span>
                ))}
              </div>
              Trusted by 186 kitchens and 64 community organisations.
            </div>
          </div>
          <div className="relative rise rise-delay lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80"
              alt="A restaurant dining room set for service"
              className="h-[460px] w-full rounded-[2rem] object-cover"
            />
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
              alt="A shared table of plated food"
              className="absolute -bottom-8 -left-2 hidden h-36 w-44 rounded-3xl border-4 border-paper object-cover shadow-card sm:block"
            />
            <div className="absolute -right-2 top-6 hidden w-56 rounded-3xl border border-line bg-cream p-4 shadow-lift sm:block">
              <p className="text-xs uppercase tracking-[0.14em] text-leaf">Live nearby</p>
              <p className="mt-2 font-display text-3xl leading-none">14 donations</p>
              <p className="mt-2 text-sm text-ink-soft">Within 3 km of Richmond Town, still inside their collection window.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-cream">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
          {[
            ["48,260", "meals redirected"],
            ["186", "food partners"],
            ["64", "verified NGOs"],
            ["12 min", "median claim time"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-4xl leading-none sm:text-5xl">{n}</p>
              <p className="mt-2 text-sm text-ink-soft">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">How SharePlate works</p>
          <h2 className="display mt-3 text-4xl sm:text-5xl">Three roles. One window of time.</h2>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {steps.map((s) => (
            <article key={s.n} className={`rounded-[2rem] p-6 ${s.tone}`}>
              <p className="text-sm opacity-70">{s.n}</p>
              <h3 className="mt-6 font-display text-3xl leading-none">{s.title}</h3>
              <p className="mt-4 text-sm leading-relaxed opacity-80">{s.text}</p>
            </article>
          ))}
        </div>
        <Link href="/how-it-works" className="mt-6 inline-block text-sm font-medium underline decoration-line underline-offset-4">
          See each workflow
        </Link>
      </section>

      <section className="bg-paper-deep/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">Open now</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Food waiting for a claim.</h2>
            </div>
            <Link href="/food" className="hidden text-sm font-medium sm:inline">Browse all</Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {featured.map((d) => (
              <DonationCard key={d.id} donation={d} href={`/food/${d.id}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <article className="overflow-hidden rounded-[2rem] border border-line bg-cream">
          <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=80" alt="Hotel dining room" className="h-56 w-full object-cover" />
          <div className="p-6">
            <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">For kitchens</p>
            <h3 className="mt-2 font-display text-4xl leading-none">Close service without closing the meal.</h3>
            <ul className="mt-5 space-y-2 text-sm text-ink-soft">
              <li>Publish a donation in under two minutes, with photos and allergens.</li>
              <li>See who claimed it, who is collecting, and when it was delivered.</li>
              <li>Keep a record that satisfies your own waste audit.</li>
            </ul>
            <Link href="/restaurant" className="mt-5 inline-block rounded-full bg-pine px-4 py-2 text-sm text-cream">Open the kitchen view</Link>
          </div>
        </article>
        <article className="overflow-hidden rounded-[2rem] border border-line bg-cream">
          <img src="https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=1400&q=80" alt="People preparing a shared meal" className="h-56 w-full object-cover" />
          <div className="p-6">
            <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">For NGOs</p>
            <h3 className="mt-2 font-display text-4xl leading-none">Plan the night meal around what is real.</h3>
            <ul className="mt-5 space-y-2 text-sm text-ink-soft">
              <li>Filter by distance, category, and the time you can still collect.</li>
              <li>Read storage and allergen notes before you commit a cook.</li>
              <li>Track pending claims through to a completed handover.</li>
            </ul>
            <Link href="/ngo" className="mt-5 inline-block rounded-full bg-pine px-4 py-2 text-sm text-cream">Open the NGO view</Link>
          </div>
        </article>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-8 rounded-[2rem] bg-pine px-6 py-10 text-cream lg:grid-cols-2 lg:px-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-cream/50">Platform impact</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">18.4 tonnes kept in the meal, not the bin.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75">
              This quarter’s Bengaluru pilot. Figures below are SharePlate handovers — food that was listed, claimed, collected, and marked delivered.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["62%", "claimed within 30 minutes"],
              ["97%", "volunteer deliveries on time"],
              ["4.1 km", "average collection distance"],
              ["0", "meals listed without allergen notes"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-3xl bg-cream/8 p-4">
                <p className="font-display text-4xl">{n}</p>
                <p className="mt-2 text-sm text-cream/70">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="display text-4xl sm:text-5xl">From the people who use it.</h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-[2rem] border border-line bg-cream p-6">
              <blockquote className="font-display text-2xl leading-snug">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <img src={t.image} alt="" className="h-12 w-12 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-ink-soft">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">Partners in the pilot</p>
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
            {partners.map((p) => (
              <span key={p} className="font-display text-2xl text-ink/80">{p}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-[#1c1410] px-6 py-12 text-cream sm:px-12">
          <p className="text-xs uppercase tracking-[0.16em] text-saffron">Tonight’s service is already ending</p>
          <h2 className="display mt-3 max-w-3xl text-4xl sm:text-6xl">Put the extra trays on a route, not in a bin.</h2>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register/restaurant" className="rounded-full bg-persimmon px-6 py-3 text-center text-sm">Donate surplus food</Link>
            <Link href="/food" className="rounded-full border border-cream/20 px-6 py-3 text-center text-sm">See what is available</Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
