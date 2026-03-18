import { Injectable } from "@nestjs/common";
import { Prisma } from "@stockflow/database";
import { PrismaService } from "../prisma/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { ListProductsDto } from "./dto/list-products.dto";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  create(organizationId: string, dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        name: dto.name,
        sku: dto.sku,
        price: dto.price,
        cost: dto.cost,
        minStock: dto.minStock ?? 0,
        currentStock: 0,
        organizationId
      }
    });
  }

  async findAll(organizationId: string, dto: ListProductsDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const where: Prisma.ProductWhereInput = {
      organizationId,
      ...(dto.search
        ? {
            OR: [
              { name: { contains: dto.search, mode: "insensitive" } },
              { sku: { contains: dto.search, mode: "insensitive" } }
            ]
          }
        : {})
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.product.count({ where })
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit
      }
    };
  }
}