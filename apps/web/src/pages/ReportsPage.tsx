import { FormEvent, useState } from "react";
import type { ProfitReport } from "@stockflow/types";
import { getProfitReport, getSalesReport } from "../api/endpoints";
import { DataTable } from "../components/ui/DataTable";
import { StatCard } from "../components/ui/StatCard";
import { useAuthStore } from "../stores/auth.store";

interface SalesDaily {
  date: string;
  amount: number;
}

export function ReportsPage() {
  const token = useAuthStore((state) => state.token);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [salesDaily, setSalesDaily] = useState<SalesDaily[]>([]);
  const [profit, setProfit] = useState<ProfitReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReports = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!token) return;

    setError(null);
    try {
      const [sales, profitSummary] = await Promise.all([
        getSalesReport(token, from || undefined, to || undefined),
        getProfitReport(token, from || undefined, to || undefined)
      ]);
      setSalesDaily(sales.daily);
      setProfit(profitSummary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reports");
    }
  };

  const currency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Reports</h2>

      <form className="card grid gap-3 p-4 md:grid-cols-4" onSubmit={loadReports}>
        <input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        <button className="btn-primary" type="submit">
          Load Reports
        </button>
      </form>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {profit ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Revenue" value={currency(profit.revenue)} />
          <StatCard label="COGS" value={currency(profit.cogs)} />
          <StatCard label="Gross Profit" value={currency(profit.grossProfit)} />
          <StatCard label="Gross Margin" value={`${profit.grossMarginPct.toFixed(2)}%`} />
          <StatCard label="Sales Count" value={String(profit.salesCount)} />
          <StatCard label="Items Sold" value={String(profit.itemsSold)} />
        </div>
      ) : null}

      <DataTable
        columns={[
          { key: "date", header: "Date" },
          {
            key: "amount",
            header: "Sales Amount",
            render: (row) => currency(row.amount)
          }
        ]}
        rows={salesDaily}
        emptyText="Run report to view daily sales"
      />

      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Top Products By Gross Profit</h3>
      <DataTable
        columns={[
          { key: "name", header: "Product" },
          { key: "sku", header: "SKU" },
          { key: "unitsSold", header: "Units" },
          { key: "revenue", header: "Revenue", render: (row) => currency(row.revenue) },
          { key: "cogs", header: "COGS", render: (row) => currency(row.cogs) },
          { key: "grossProfit", header: "Gross Profit", render: (row) => currency(row.grossProfit) }
        ]}
        rows={profit?.topProducts ?? []}
        emptyText="Run report to view product profitability"
      />
    </section>
  );
}