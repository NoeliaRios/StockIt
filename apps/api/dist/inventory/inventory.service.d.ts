import { Prisma } from "@stockflow/database";
import { PrismaService } from "../prisma/prisma.service";
import { ListMovementsDto } from "./dto/list-movements.dto";
export interface StockCheckItem {
    productId: string;
    quantity: number;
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
export declare class InventoryService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    applyPurchase(organizationId: string, productId: string, quantity: number, referenceId: string, tx: Prisma.TransactionClient): Promise<void>;
    applySale(organizationId: string, productId: string, quantity: number, referenceId: string, tx: Prisma.TransactionClient): Promise<void>;
    checkStockAvailability(organizationId: string, items: StockCheckItem[]): Promise<void>;
    listMovements(organizationId: string, dto: ListMovementsDto): Promise<{
        data: ({
            product: {
                id: string;
                name: string;
                sku: string;
            };
        } & {
            id: string;
            organizationId: string;
            createdAt: Date;
            productId: string;
            type: import("@stockflow/database").$Enums.MovementType;
            quantity: number;
            referenceId: string;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
        };
    }>;
    listLowStockAlerts(organizationId: string): Promise<InventoryAlert[]>;
}
