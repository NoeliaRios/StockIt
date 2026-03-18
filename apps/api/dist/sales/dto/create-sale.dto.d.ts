declare class CreateSaleItemDto {
    productId: string;
    quantity: number;
    price: number;
}
export declare class CreateSaleDto {
    items: CreateSaleItemDto[];
}
export {};
