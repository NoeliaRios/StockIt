import { FormEvent, useEffect, useState } from "react";
import type { Product } from "@stockflow/types";
import { createProduct, listProducts } from "../api/endpoints";
import { DataTable } from "../components/ui/DataTable";
import { useAuthStore } from "../stores/auth.store";

export function ProductsPage() {
  const token = useAuthStore((state) => state.token);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("0");
  const [cost, setCost] = useState("0");
  const [minStock, setMinStock] = useState("0");

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const result = await listProducts(token);
      setProducts(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const onCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;

    try {
      await createProduct(token, {
        name,
        sku,
        price: Number(price),
        cost: Number(cost),
        minStock: Number(minStock)
      });

      setName("");
      setSku("");
      setPrice("0");
      setCost("0");
      setMinStock("0");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create product");
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Products</h2>

      <form className="card grid gap-3 p-4 md:grid-cols-5" onSubmit={onCreate}>
        <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input className="input" placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} required />
        <input className="input" type="number" step="0.01" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} required />
        <input className="input" type="number" step="0.01" placeholder="Cost" value={cost} onChange={(e) => setCost(e.target.value)} required />
        <div className="flex gap-2">
          <input className="input" type="number" placeholder="Min" value={minStock} onChange={(e) => setMinStock(e.target.value)} required />
          <button className="btn-primary" type="submit">
            Add
          </button>
        </div>
      </form>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <DataTable
        columns={[
          { key: "name", header: "Name" },
          { key: "sku", header: "SKU" },
          { key: "price", header: "Price" },
          { key: "cost", header: "Cost" },
          { key: "currentStock", header: "Stock" },
          { key: "minStock", header: "Min" }
        ]}
        rows={products}
        emptyText={loading ? "Loading products..." : "No products"}
      />
    </section>
  );
}