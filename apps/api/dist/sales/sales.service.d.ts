import { PrismaService } from "../prisma/prisma.service";
import { InventoryService } from "../inventory/inventory.service";
import { CreateSaleDto } from "./dto/create-sale.dto";
import { ListSalesDto } from "./dto/list-sales.dto";
export declare class SalesService {
    private readonly prisma;
    private readonly inventoryService;
    constructor(prisma: PrismaService, inventoryService: InventoryService);
    create(organizationId: string, dto: CreateSaleDto): Promise<{
        items: {
            id: string;
            productId: string;
            quantity: number;
            price: import("@stockflow/database/src/generated/runtime/library").Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        organizationId: string;
        createdAt: Date;
        totalPrice: import("@stockflow/database/src/generated/runtime/library").Decimal;
    }>;
    findAll(organizationId: string, dto: ListSalesDto): Promise<{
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
                price: import("@stockflow/database/src/generated/runtime/library").Decimal;
                saleId: string;
            })[];
        } & {
            id: string;
            organizationId: string;
            createdAt: Date;
            totalPrice: import("@stockflow/database/src/generated/runtime/library").Decimal;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
        };
    }>;
}
