import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { InventoryService } from "../inventory/inventory.service";
import { CreateSaleDto } from "./dto/create-sale.dto";
import { ListSalesDto } from "./dto/list-sales.dto";

@Injectable()
export class SalesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService
  ) {}

  async create(organizationId: string, dto: CreateSaleDto) {
    const productIds = [...new Set(dto.items.map((item) => item.productId))];

    const products = await this.prisma.product.findMany({
      where: { organizationId, id: { in: productIds } },
      select: { id: true }
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException("One or more products do not belong to this organization");
    }

    await this.inventoryService.checkStockAvailability(
      organizationId,
      dto.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    );

    const totalPrice = dto.items.reduce((sum, item) => sum + item.quantity * item.price, 0);

    return this.prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          organizationId,
          totalPrice,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price
            }))
          }
        },
        include: {
          items: true
        }
      });

      for (const item of dto.items) {
        await this.inventoryService.applySale(
          organizationId,
          item.productId,
          item.quantity,
          sale.id,
          tx
        );
      }

      return sale;
    });
  }

  async findAll(organizationId: string, dto: ListSalesDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.sale.findMany({
        where: { organizationId },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.sale.count({ where: { organizationId } })
    ]);

    return {
      data,
      meta: { total, page, limit }
    };
  }
}