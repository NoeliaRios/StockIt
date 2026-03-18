import type { InventoryAlert, StockMovement } from "@stockflow/types";
import { create } from "zustand";
import { getSalesReport, listInventoryAlerts, listProducts, listStockMovements } from "../api/endpoints";

interface DashboardStats {
  todaySales: number;
  totalInventoryValue: number;
}

interface InventoryState {
  movements: StockMovement[];
  alerts: InventoryAlert[];
  stats: DashboardStats;
  loading: boolean;
  error: string | null;
  loadMovements: (token: string) => Promise<void>;
  loadAlerts: (token: string) => Promise<void>;
  loadDashboard: (token: string) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  movements: [],
  alerts: [],
  stats: {
    todaySales: 0,
    totalInventoryValue: 0
  },
  loading: false,
  error: null,
  async loadMovements(token) {
    set({ loading: true, error: null });
    try {
      const response = await listStockMovements(token);
      set({ movements: response.data, loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : "Could not load movements" });
    }
  },
  async loadAlerts(token) {
    set({ loading: true, error: null });
    try {
      const alerts = await listInventoryAlerts(token);
      set({ alerts, loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : "Could not load alerts" });
    }
  },
  async loadDashboard(token) {
    set({ loading: true, error: null });
    try {
      const [alerts, products, salesReport] = await Promise.all([
        listInventoryAlerts(token),
        listProducts(token),
        getSalesReport(token)
      ]);

      const today = new Date().toISOString().slice(0, 10);
      const todaySales = salesReport.daily.find((d) => d.date === today)?.amount ?? 0;
      const totalInventoryValue = products.data.reduce(
        (sum, product) => sum + product.currentStock * Number(product.cost),
        0
      );

      set({
        alerts,
        stats: { todaySales, totalInventoryValue },
        loading: false
      });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : "Could not load dashboard" });
    }
  }
}));