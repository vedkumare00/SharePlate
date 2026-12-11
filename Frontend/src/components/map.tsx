
import type { Donation } from "@/lib/data";

interface NeighborhoodMapProps {
  donations?: Donation[];
  route?: {
    pickupAddress: string;
    deliveryAddress: string;
  };
}

export function NeighborhoodMap({
  donations = [],
  route,
}: NeighborhoodMapProps) {
  return (
    <div className="map-grid relative min-h-[420px] overflow-hidden rounded-[2rem] border border-line">
      <svg viewBox="0 0 600 420" className="absolute inset-0 h-full w-full">
        <path d="M40 80 C 140 60, 180 140, 260 120 S 420 40, 560 90" fill="none" stroke="#14382c" strokeOpacity="0.35" strokeWidth="8" />
        <path d="M80 300 C 180 250, 240 340, 360 280 S 500 320, 560 250" fill="none" stroke="#14382c" strokeOpacity="0.25" strokeWidth="6" />
        <path d="M300 20 L 330 400" fill="none" stroke="#e2a23a" strokeOpacity="0.7" strokeWidth="4" />
      </svg>

      {route ? (
        <>
          <div className="absolute left-[20%] top-[35%] -translate-x-1/2">
            <span className="block rounded-2xl bg-cream px-3 py-2 text-xs shadow-lift">
              <span className="block font-semibold">Pickup</span>
              <span className="text-ink-soft">{route.pickupAddress}</span>
            </span>
            <span className="mx-auto mt-1 block h-3 w-3 rounded-full bg-persimmon" />
          </div>

          <div className="absolute left-[75%] top-[65%] -translate-x-1/2">
            <span className="block rounded-2xl bg-cream px-3 py-2 text-xs shadow-lift">
              <span className="block font-semibold">Delivery</span>
              <span className="text-ink-soft">{route.deliveryAddress}</span>
            </span>
            <span className="mx-auto mt-1 block h-3 w-3 rounded-full bg-pine" />
          </div>
        </>
      ) : (
        donations.map((d, i) => {
          const left = 12 + ((d.distanceKm * 17 + i * 23) % 70);
          const top = 18 + ((d.servings + i * 13) % 62);

          return (
            <a
              key={d.id}
              href={`/food/${d.id}`}
              className="absolute max-w-[10rem] -translate-x-1/2 -translate-y-full"
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              <span className="block rounded-2xl bg-cream px-3 py-2 text-xs shadow-lift">
                <span className="block font-medium">{d.area}</span>
                <span className="text-ink-soft">{d.quantity}</span>
              </span>
              <span className="mx-auto mt-1 block h-2 w-2 rounded-full bg-persimmon" />
            </a>
          );
        })
      )}

      <p className="absolute bottom-3 left-3 rounded-full bg-cream/90 px-3 py-1 text-xs">
        Schematic route preview · not a live map
      </p>
    </div>
  );
}
