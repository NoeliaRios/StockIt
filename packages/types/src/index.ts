export type UserRole = "ADMIN" | "STAFF";

export interface AuthUser {
  userId: string;
  organizationId: string;
  role: UserRole;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Organization {
  id: string;
  name: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: string;
  cost: string;
  currentStock: number;
  minStock: number;
  organizationId: string;
  createdAt: string;
}

export interface InventoryAlert {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  minStock: number;
  shortage: number;
  severity: "OUT_OF_STOCK" | "LOW_STOCK";
}

export interface PurchaseItemInput {
  productId: string;
  quantity: number;
  cost: number;
}

export interface SaleItemInput {
  productId: string;
  quantity: number;
  price: number;
}

export interface StockMovement {
  id: string;
  organizationId: string;
  productId: string;
  type: "PURCHASE" | "SALE" | "ADJUSTMENT";
  quantity: number;
  referenceId: string;
  createdAt: string;
}

export interface ProfitTopProduct {
  productId: string;
  name: string;
  sku: string;
  unitsSold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
}

export interface ProfitReport {
  revenue: number;
  cogs: number;
  grossProfit: number;
  grossMarginPct: number;
  salesCount: number;
  itemsSold: number;
  topProducts: ProfitTopProduct[];
  period: {
    from: string | null;
    to: string | null;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}