import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6 text-center">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">SharePlate</p>
        <h1 className="display mt-3 text-5xl">That page is not on the menu.</h1>
        <Link href="/" className="mt-6 inline-block rounded-full bg-pine px-5 py-2.5 text-sm text-cream">
          Back home
        </Link>
      </div>
    </div>
  );
}
