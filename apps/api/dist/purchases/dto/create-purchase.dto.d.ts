declare class CreatePurchaseItemDto {
    productId: string;
    quantity: number;
    cost: number;
}
export declare class CreatePurchaseDto {
    supplierName: string;
    items: CreatePurchaseItemDto[];
}
export {};
