import { MovementType } from "@stockflow/database";
export declare class ListMovementsDto {
    page?: number;
    limit?: number;
    productId?: string;
    type?: MovementType;
    from?: string;
    to?: string;
}
