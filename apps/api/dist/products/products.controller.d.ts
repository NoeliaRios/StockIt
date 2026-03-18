import { RequestUser } from "../common/interfaces/request-user.interface";
import { CreateProductDto } from "./dto/create-product.dto";
import { ListProductsDto } from "./dto/list-products.dto";
import { ProductsService } from "./products.service";
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(user: RequestUser, dto: CreateProductDto): import("@stockflow/database").Prisma.Prisma__ProductClient<{
        id: string;
        organizationId: string;
        createdAt: Date;
        name: string;
        sku: string;
        price: import("@stockflow/database/src/generated/runtime/library").Decimal;
        cost: import("@stockflow/database/src/generated/runtime/library").Decimal;
        currentStock: number;
        minStock: number;
    }, never, import("@stockflow/database/src/generated/runtime/library").DefaultArgs, import("@stockflow/database").Prisma.PrismaClientOptions>;
    findAll(user: RequestUser, query: ListProductsDto): Promise<{
        data: {
            id: string;
            organizationId: string;
            createdAt: Date;
            name: string;
            sku: string;
            price: import("@stockflow/database/src/generated/runtime/library").Decimal;
            cost: import("@stockflow/database/src/generated/runtime/library").Decimal;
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
