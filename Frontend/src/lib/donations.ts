export const DONATION_CATEGORIES = [
  "Cooked Food",
  "Bakery",
  "Fruits",
  "Vegetables",
  "Packaged Food",
  "Other",
] as const;

export const DONATION_UNITS = [
  "kg",
  "grams",
  "litres",
  "packets",
  "plates",
] as const;

export const DONATION_STATUSES = [
  "Available",
  "Accepted",
  "Assigned",
  "Collected",
  "Delivered",
  "Cancelled",
] as const;

export const DONATION_LIFECYCLE_STEPS = [
  "Available",
  "Accepted",
  "Assigned",
  "Collected",
  "Delivered",
] as const;

export const NGO_TRACKING_STATUSES = [
  "Accepted",
  "Assigned",
  "Collected",
  "Delivered",
] as const;

export type DonationCategory = (typeof DONATION_CATEGORIES)[number];
export type DonationUnit = (typeof DONATION_UNITS)[number];
export type DonationStatus = (typeof DONATION_STATUSES)[number] | "Expired";

export interface DonationParty {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  businessType?: string;
  contactPerson?: string;
  neighborhood?: string;
  travelMode?: string;
}

export interface DonationRecord {
  _id: string;
  restaurant: string | DonationParty;
  foodName: string;
  category: DonationCategory | string;
  description?: string;
  quantity: number;
  unit: DonationUnit | string;
  preparedAt: string;
  expiresAt: string;
  pickupAddress: string;
  pickupTime: string;
  imageUrl?: string;
  allergens?: string[];
  storageInstructions?: string;
  specialInstructions?: string;
  status: DonationStatus | string;
  acceptedBy?: string | DonationParty | null;
  acceptedAt?: string | null;
  assignedVolunteer?: string | DonationParty | null;
  assignedAt?: string | null;
  collectedAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DonationListResponse {
  success: boolean;
  count: number;
  donations: DonationRecord[];
}

export interface DonationSingleResponse {
  success: boolean;
  message?: string;
  donation: DonationRecord;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function toDateTimeLocalValue(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function isDonationExpired(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const ts = new Date(expiresAt).getTime();
  return Number.isFinite(ts) && ts <= Date.now();
}

export function getEffectiveDonationStatus(
  donation: Pick<DonationRecord, "status" | "expiresAt">,
): string {
  if (donation.status === "Available" && isDonationExpired(donation.expiresAt)) {
    return "Expired";
  }
  return donation.status;
}

export function isDonationBlockedByExpiry(donation: {
  status: string;
  expiresAt?: string | null;
}): boolean {
  if (
    donation.status === "Collected" ||
    donation.status === "Delivered" ||
    donation.status === "Cancelled"
  ) {
    return false;
  }
  return isDonationExpired(donation.expiresAt);
}

export function getDisplayParty(party?: string | DonationParty | null): DonationParty | null {
  if (!party || typeof party === "string") return null;
  return party;
}

export function buildMonthlyDonationSeries(donations: DonationRecord[]) {
  const now = new Date();
  const buckets: { key: string; month: string; meals: number; donations: number }[] = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const month = d.toLocaleString(undefined, { month: "short" });
    buckets.push({ key, month, meals: 0, donations: 0 });
  }

  for (const item of donations) {
    const d = new Date(item.createdAt || item.preparedAt);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) {
      bucket.donations += 1;
      bucket.meals += Number(item.quantity) || 0;
    }
  }

  return buckets.map(({ month, meals, donations: count }) => ({
    month,
    meals,
    donations: count,
  }));
}
