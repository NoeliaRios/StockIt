import { RequestUser } from "../common/interfaces/request-user.interface";
import { CreatePurchaseDto } from "./dto/create-purchase.dto";
import { ListPurchasesDto } from "./dto/list-purchases.dto";
import { PurchasesService } from "./purchases.service";
export declare class PurchasesController {
    private readonly purchasesService;
    constructor(purchasesService: PurchasesService);
    create(user: RequestUser, dto: CreatePurchaseDto): Promise<{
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
    findAll(user: RequestUser, query: ListPurchasesDto): Promise<{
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
