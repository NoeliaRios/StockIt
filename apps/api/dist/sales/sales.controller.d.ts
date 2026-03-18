import { RequestUser } from "../common/interfaces/request-user.interface";
import { CreateSaleDto } from "./dto/create-sale.dto";
import { ListSalesDto } from "./dto/list-sales.dto";
import { SalesService } from "./sales.service";
export declare class SalesController {
    private readonly salesService;
    constructor(salesService: SalesService);
    create(user: RequestUser, dto: CreateSaleDto): Promise<{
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
    findAll(user: RequestUser, query: ListSalesDto): Promise<{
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
