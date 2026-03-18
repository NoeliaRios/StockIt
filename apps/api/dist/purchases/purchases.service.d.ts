import { PrismaService } from "../prisma/prisma.service";
import { InventoryService } from "../inventory/inventory.service";
import { CreatePurchaseDto } from "./dto/create-purchase.dto";
import { ListPurchasesDto } from "./dto/list-purchases.dto";
export declare class PurchasesService {
    private readonly prisma;
    private readonly inventoryService;
    constructor(prisma: PrismaService, inventoryService: InventoryService);
    create(organizationId: string, dto: CreatePurchaseDto): Promise<{
        items: {
            id: string;
            productId: string;
            quantity: number;
            cost: import("@stockflow/database/src/generated/runtime/library").Decimal;
            purchaseId: string;
        }[];
    } & {
        id: string;
        organizationId: string;
        createdAt: Date;
        supplierName: string;
        totalCost: import("@stockflow/database/src/generated/runtime/library").Decimal;
    }>;
    findAll(organizationId: string, dto: ListPurchasesDto): Promise<{
        data: ({
            items: ({
                product: {
                    id: string;
                    name: string;
                    sku: string;
                };
            } & {
                id: string;
                productId: string;
                quantity: number;
                cost: import("@stockflow/database/src/generated/runtime/library").Decimal;
                purchaseId: string;
            })[];
        } & {
            id: string;
            organizationId: string;
            createdAt: Date;
            supplierName: string;
            totalCost: import("@stockflow/database/src/generated/runtime/library").Decimal;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
        };
    }>;
}
