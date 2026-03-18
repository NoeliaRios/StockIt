import { Prisma } from "@stockflow/database";
import { PrismaService } from "../prisma/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { ListProductsDto } from "./dto/list-products.dto";
export declare class ProductsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(organizationId: string, dto: CreateProductDto): Prisma.Prisma__ProductClient<{
        id: string;
        organizationId: string;
        createdAt: Date;
        name: string;
        sku: string;
        price: Prisma.Decimal;
        cost: Prisma.Decimal;
        currentStock: number;
        minStock: number;
    }, never, import("@stockflow/database/src/generated/runtime/library").DefaultArgs, Prisma.PrismaClientOptions>;
    findAll(organizationId: string, dto: ListProductsDto): Promise<{
        data: {
            id: string;
            organizationId: string;
            createdAt: Date;
            name: string;
            sku: string;
            price: Prisma.Decimal;
            cost: Prisma.Decimal;
            currentStock: number;
            minStock: number;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
        };
    }>;
}
