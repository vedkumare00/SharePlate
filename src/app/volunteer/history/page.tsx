import { PageHead } from "@/components/dashboard-shell";
import { completedDeliveries } from "@/lib/data";

export default function HistoryPage() {
  return (
    <div>
      <PageHead kicker="Completed deliveries" title="Routes you already closed." />
      <div className="overflow-hidden rounded-[2rem] border border-line bg-cream">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">Ref</th>
              <th className="px-3 py-3 font-medium">Delivery</th>
              <th className="px-3 py-3 font-medium">Route</th>
              <th className="px-3 py-3 font-medium">When</th>
              <th className="px-5 py-3 font-medium">Meals</th>
            </tr>
          </thead>
          <tbody>
            {completedDeliveries.map((d) => (
              <tr key={d.id} className="border-t border-line">
                <td className="px-5 py-3">{d.id}</td>
                <td className="px-3 py-3 font-medium">{d.title}</td>
                <td className="px-3 py-3">{d.route}</td>
                <td className="px-3 py-3">{d.when}</td>
                <td className="px-5 py-3">{d.meals}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
