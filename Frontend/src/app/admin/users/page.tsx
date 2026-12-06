"use client";

import { useMemo, useState } from "react";
import { users } from "@/lib/data";
import { PageHead } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui";

export default function UsersPage() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All");
  const rows = useMemo(
    () => users.filter((u) => (role === "All" || u.role === role) && u.name.toLowerCase().includes(q.toLowerCase())),
    [q, role],
  );
  return (
    <div>
      <PageHead kicker="Account management" title="Everyone on the platform." text="Search by name and narrow by role. Status shows verification or activity." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search accounts" className="rounded-2xl border border-line bg-cream px-4 py-3 text-sm sm:flex-1" />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-2xl border border-line bg-cream px-4 py-3 text-sm">
          {["All", "Restaurant", "NGO", "Volunteer"].map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-[2rem] border border-line bg-cream">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-3 py-3 font-medium">Role</th>
              <th className="px-3 py-3 font-medium">Area</th>
              <th className="px-3 py-3 font-medium">Since</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.name} className="border-t border-line">
                <td className="px-5 py-3 font-medium">{u.name}</td>
                <td className="px-3 py-3"><Badge>{u.role}</Badge></td>
                <td className="px-3 py-3">{u.area}</td>
                <td className="px-3 py-3">{u.since}</td>
                <td className="px-5 py-3"><Badge>{u.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
