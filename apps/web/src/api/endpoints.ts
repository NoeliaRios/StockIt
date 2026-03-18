import type {
  InventoryAlert,
  LoginResponse,
  Organization,
  PaginatedResponse,
  Product,
  ProfitReport,
  PurchaseItemInput,
  SaleItemInput,
  StockMovement
} from "@stockflow/types";
import { apiRequest } from "./client";

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>({
    path: "/auth/login",
    method: "POST",
    body: { email, password }
  });
}

export function getCurrentOrganization(token: string) {
  return apiRequest<Organization>({ path: "/organizations/me", token });
}

export function listProducts(token: string) {
  return apiRequest<PaginatedResponse<Product>>({ path: "/products", token });
}

export function createProduct(
  token: string,
  payload: { name: string; sku: string; price: number; cost: number; minStock: number }
) {
  return apiRequest<Product>({ path: "/products", method: "POST", token, body: payload });
}

export function listPurchases(token: string) {
  return apiRequest<PaginatedResponse<unknown>>({ path: "/purchases", token });
}

export function createPurchase(token: string, supplierName: string, items: PurchaseItemInput[]) {
  return apiRequest({
    path: "/purchases",
    method: "POST",
    token,
    body: { supplierName, items }
  });
}

export function listSales(token: string) {
  return apiRequest<PaginatedResponse<unknown>>({ path: "/sales", token });
}

export function createSale(token: string, items: SaleItemInput[]) {
  return apiRequest({
    path: "/sales",
    method: "POST",
    token,
    body: { items }
  });
}

export function listStockMovements(token: string) {
  return apiRequest<PaginatedResponse<StockMovement>>({ path: "/inventory/movements", token });
}

export function listInventoryAlerts(token: string) {
  return apiRequest<InventoryAlert[]>({ path: "/inventory/alerts", token });
}

export function getSalesReport(token: string, from?: string, to?: string) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  return apiRequest<{
    summary: { totalSalesAmount: number; totalSalesCount: number };
    daily: Array<{ date: string; amount: number }>;
  }>({ path: `/reports/sales${params.toString() ? `?${params.toString()}` : ""}`, token });
}

export function getProfitReport(token: string, from?: string, to?: string) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  return apiRequest<ProfitReport>({
    path: `/reports/profit${params.toString() ? `?${params.toString()}` : ""}`,
    token
  });
}