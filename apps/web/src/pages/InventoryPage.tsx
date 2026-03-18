import { useEffect } from "react";
import { DataTable } from "../components/ui/DataTable";
import { useAuthStore } from "../stores/auth.store";
import { useInventoryStore } from "../stores/inventory.store";

export function InventoryPage() {
  const token = useAuthStore((state) => state.token);
  const { movements, alerts, loadMovements, loadAlerts, loading } = useInventoryStore();

  useEffect(() => {
    if (!token) return;
    void Promise.all([loadMovements(token), loadAlerts(token)]);
  }, [token, loadMovements, loadAlerts]);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Inventory</h2>

      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Stock Movements</h3>
      <DataTable
        columns={[
          { key: "productId", header: "Product ID" },
          { key: "type", header: "Type" },
          { key: "quantity", header: "Quantity" },
          {
            key: "createdAt",
            header: "Date",
            render: (row) => new Date(row.createdAt).toLocaleString()
          }
        ]}
        rows={movements}
        emptyText={loading ? "Loading movements..." : "No movements"}
      />

      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Low Stock Alerts</h3>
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
        emptyText={loading ? "Loading alerts..." : "No alerts"}
      />
    </section>
  );
}