
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { areas, categories } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge, EmptyState } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api";

interface Donation {
    _id: string;
    foodName: string;
    category: string;
    description?: string;
    quantity: number;
    unit: string;
    preparedAt: string;
    expiresAt: string;
    pickupAddress: string;
    pickupTime: string;
    imageUrl?: string;
    status: string;
    restaurant?: {
        _id: string;
        name: string;
        address?: string;
        phone?: string;
    };
}

interface DonationResponse {
    success: boolean;
    count: number;
    donations: Donation[];
}

export default function DiscoverPage() {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [area, setArea] = useState("All");

    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch donations from backend
    useEffect(() => {
        const fetchDonations = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await apiFetch<DonationResponse>(
                    "/api/donations/available"
                );

                setDonations(response.donations || []);

            } catch (err) {
                console.error("Discover donations error:", err);

                setError(
                    err instanceof ApiError
                        ? err.message
                        : "Unable to load donations. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDonations();
    }, []);

    // Filter donations
    const list = useMemo(() => {
        return donations.filter((d) => {
            const searchText = (
                `${d.foodName} ${d.restaurant?.name || ""} ${d.description || ""}`
            ).toLowerCase();

            const matchesSearch = searchText.includes(query.toLowerCase());

            const matchesCategory =
                category === "All" || d.category === category;

            const matchesArea =
                area === "All" ||
                (d.pickupAddress || "")
                    .toLowerCase()
                    .includes(area.toLowerCase());

            return (
                d.status === "Available" &&
                new Date(d.expiresAt).getTime() > Date.now() &&
                matchesSearch &&
                matchesCategory &&
                matchesArea
            );
        });
    }, [donations, query, category, area]);

    return (
        <div>
            <PageHead
                kicker="Food discovery"
                title="Claim what your kitchen can still use."
                text="Browse fresh food donations shared by restaurants near you."
            />

            {/* Search and filters */}
            <div className="grid gap-3 rounded-[2rem] border border-line bg-cream p-4 md:grid-cols-3">

                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search food or restaurant"
                    className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm"
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm"
                >
                    <option value="All">All Categories</option>

                    {categories.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>

                <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="rounded-2xl border border-line bg-paper px-3 py-3 text-sm"
                >
                    <option value="All">All Areas</option>

                    {areas.map((a) => (
                        <option key={a} value={a}>
                            {a}
                        </option>
                    ))}
                </select>
            </div>

            {/* Loading */}
            {loading && (
                <div className="mt-8 text-center text-ink-soft">
                    Loading available food donations...
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="mt-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                    <button
                        onClick={() => window.location.reload()}
                        className="ml-2 underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* No donations */}
            {!loading && !error && list.length === 0 && (
                <div className="mt-6">
                    <EmptyState
                        title="No available donations match"
                        body="Restaurants have not shared matching donations yet. Try changing your search or filters."
                    />
                </div>
            )}

            {/* Donation cards */}
            {!loading && !error && list.length > 0 && (
                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">

                    {list.map((d) => (
                        <article
                            key={d._id}
                            className="card-hover overflow-hidden rounded-[2rem] border border-line bg-cream"
                        >
                            <img
                                src={d.imageUrl || "/placeholder-food.png"}
                                alt={d.foodName}
                                className="h-44 w-full object-cover"
                            />

                            <div className="p-4">

                                <div className="flex items-center justify-between">
                                    <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">
                                        {d.category}
                                    </p>

                                    <Badge>{d.status}</Badge>
                                </div>

                                <h3 className="mt-2 font-display text-3xl leading-none">
                                    {d.foodName}
                                </h3>

                                <p className="mt-2 text-sm text-ink-soft">
                                    Donated by: {d.restaurant?.name || "Restaurant"}
                                </p>

                                {d.description && (
                                    <p className="mt-2 text-sm text-ink-soft">
                                        {d.description}
                                    </p>
                                )}

                                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">

                                    <div>
                                        <dt className="text-xs text-ink-soft">
                                            Quantity
                                        </dt>
                                        <dd>
                                            {d.quantity} {d.unit}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-xs text-ink-soft">
                                            Pickup time
                                        </dt>
                                        <dd>{d.pickupTime}</dd>
                                    </div>

                                    <div>
                                        <dt className="text-xs text-ink-soft">
                                            Expiry
                                        </dt>
                                        <dd>
                                            {new Date(d.expiresAt).toLocaleString()}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-xs text-ink-soft">
                                            Pickup address
                                        </dt>
                                        <dd>{d.pickupAddress}</dd>
                                    </div>

                                </dl>

                                <div className="mt-4 flex gap-2">

                                    <Link
                                        href={`/ngo/donations/${d._id}`}
                                        className="rounded-full border border-line px-4 py-2 text-sm"
                                    >
                                        View details
                                    </Link>

                                    <Link
                                        href={`/ngo/donations/${d._id}`}
                                        className="rounded-full bg-persimmon px-4 py-2 text-sm text-cream"
                                    >
                                        Claim food
                                    </Link>

                                </div>
                            </div>
                        </article>
                    ))}

                </div>
            )}

            {!loading && !error && (
                <p className="mt-4 text-sm text-ink-soft">
                    Showing {list.length} available donations
                </p>
            )}
        </div>
    );
}
