import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame";

const roles = [
  {
    href: "/register/restaurant",
    title: "Food business",
    text: "Restaurants, hotels, bakeries, and supermarkets listing surplus.",
  },
  {
    href: "/register/ngo",
    title: "NGO",
    text: "Community kitchens and shelters that claim and receive food.",
  },
  {
    href: "/register/volunteer",
    title: "Volunteer",
    text: "Collectors who pick up from a kitchen and deliver to an NGO.",
  },
];

export default function RegisterRolePage() {
  return (
    <AuthFrame title="How will you use SharePlate?" text="Choose a role. Each registration asks only for what that workspace needs.">
      <div className="space-y-3">
        {roles.map((r) => (
          <Link key={r.href} href={r.href} className="block rounded-3xl border border-line bg-cream p-5 transition hover:-translate-y-0.5 hover:border-pine">
            <p className="font-display text-2xl">{r.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{r.text}</p>
          </Link>
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-soft">
        Already registered? <Link href="/login" className="underline">Log in</Link>
      </p>
    </AuthFrame>
  );
}
