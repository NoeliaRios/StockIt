import { FormEvent, useEffect, useState } from "react";
import type { Product, PurchaseItemInput } from "@stockflow/types";
import { createPurchase, listProducts, listPurchases } from "../api/endpoints";
import { DataTable } from "../components/ui/DataTable";
import { useAuthStore } from "../stores/auth.store";

interface PurchaseRecord {
  id: string;
  supplierName: string;
  totalCost: string;
  createdAt: string;
}

export function PurchasesPage() {
  const token = useAuthStore((state) => state.token);
  const [products, setProducts] = useState<Product[]>([]);
  const [records, setRecords] = useState<PurchaseRecord[]>([]);
  const [supplierName, setSupplierName] = useState("Main Supplier");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [cost, setCost] = useState("0");
  const [items, setItems] = useState<PurchaseItemInput[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!token) return;
    setError(null);
    try {
      const [productsResult, purchasesResult] = await Promise.all([listProducts(token), listPurchases(token)]);
      setProducts(productsResult.data);
      setProductId((prev) => prev || productsResult.data[0]?.id || "");
      setRecords(purchasesResult.data as PurchaseRecord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load purchases");
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const addItem = () => {
    if (!productId) return;
    setItems((prev) => [...prev, { productId, quantity: Number(quantity), cost: Number(cost) }]);
  };

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (!token || items.length === 0) return;

    try {
      await createPurchase(token, supplierName, items);
      setItems([]);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create purchase");
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Purchases</h2>

      <form className="card space-y-3 p-4" onSubmit={create}>
        <input className="input" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} placeholder="Supplier name" required />
        <div className="grid gap-2 md:grid-cols-4">
          <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.sku})
              </option>
            ))}
          </select>
          <input className="input" type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          <input className="input" type="number" step="0.01" min="0" value={cost} onChange={(e) => setCost(e.target.value)} />
          <button className="btn-muted" type="button" onClick={addItem}>
            Add Item
          </button>
        </div>

        <p className="text-sm text-slate-600">Items: {items.length}</p>
        <button className="btn-primary" type="submit" disabled={items.length === 0}>
          Create Purchase
        </button>
      </form>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <DataTable
        columns={[
          { key: "supplierName", header: "Supplier" },
          { key: "totalCost", header: "Total Cost" },
          {
            key: "createdAt",
            header: "Created",
            render: (row) => new Date(row.createdAt).toLocaleString()
          }
        ]}
        rows={records}
        emptyText="No purchases"
      />
    </section>
  );
}