import Link from "next/link";
import { Logo } from "./logo";

export function AuthFrame({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pine via-pine/50 to-pine/20" />
        <div className="relative flex h-full flex-col justify-between p-10 text-cream">
          <Logo tone="light" />
          <div>
            <p className="font-display text-5xl leading-none">The extra tray still has a destination.</p>
            <p className="mt-4 max-w-md text-sm text-cream/80">
              Kitchens list it. NGOs claim it. Volunteers move it. SharePlate keeps the window, the notes, and the handover in one place.
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <h1 className="font-display text-4xl leading-none">{title}</h1>
          <p className="mt-3 text-sm text-ink-soft">{text}</p>
          <div className="mt-8">{children}</div>
        </div>
        <p className="text-center text-xs text-ink-soft">
          <Link href="/" className="underline">Back to SharePlate</Link>
        </p>
      </div>
    </div>
  );
}
