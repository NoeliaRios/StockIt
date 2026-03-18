import { RequestUser } from "../common/interfaces/request-user.interface";
import { ListMovementsDto } from "./dto/list-movements.dto";
import { InventoryService } from "./inventory.service";
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
    listMovements(user: RequestUser, query: ListMovementsDto): Promise<{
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
    listAlerts(user: RequestUser): Promise<import("./inventory.service").InventoryAlert[]>;
}
