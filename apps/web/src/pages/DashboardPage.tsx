import { useEffect } from "react";
import { DataTable } from "../components/ui/DataTable";
import { StatCard } from "../components/ui/StatCard";
import { useAuthStore } from "../stores/auth.store";
import { useInventoryStore } from "../stores/inventory.store";

export function DashboardPage() {
  const token = useAuthStore((state) => state.token);
  const { alerts, stats, loading, loadDashboard } = useInventoryStore();

  useEffect(() => {
    if (token) {
      void loadDashboard(token);
    }
  }, [token, loadDashboard]);

  const currency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Today's Sales" value={currency(stats.todaySales)} />
        <StatCard label="Low Stock Alerts" value={String(alerts.length)} hint="Products at or below minimum stock" />
        <StatCard label="Total Inventory Value" value={currency(stats.totalInventoryValue)} />
      </div>

      <DataTable
        columns={[
          { key: "name", header: "Product" },
          { key: "sku", header: "SKU" },
          { key: "currentStock", header: "Current" },
          { key: "minStock", header: "Min" },
          { key: "shortage", header: "Shortage" },
          { key: "severity", header: "Severity" }
        ]}
        rows={alerts}
        emptyText={loading ? "Loading alerts..." : "No low stock alerts"}
      />
    </section>
  );
}