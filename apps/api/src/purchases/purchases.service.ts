import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { InventoryService } from "../inventory/inventory.service";
import { CreatePurchaseDto } from "./dto/create-purchase.dto";
import { ListPurchasesDto } from "./dto/list-purchases.dto";

@Injectable()
export class PurchasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService
  ) {}

  async create(organizationId: string, dto: CreatePurchaseDto) {
    const productIds = [...new Set(dto.items.map((item) => item.productId))];

    const products = await this.prisma.product.findMany({
      where: { organizationId, id: { in: productIds } },
      select: { id: true }
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException("One or more products do not belong to this organization");
    }

    const totalCost = dto.items.reduce((sum, item) => sum + item.quantity * item.cost, 0);

    return this.prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.create({
        data: {
          organizationId,
          supplierName: dto.supplierName,
          totalCost,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              cost: item.cost
            }))
          }
        },
        include: {
          items: true
        }
      });

      for (const item of dto.items) {
        await this.inventoryService.applyPurchase(
          organizationId,
          item.productId,
          item.quantity,
          purchase.id,
          tx
        );
      }

      return purchase;
    });
  }

  async findAll(organizationId: string, dto: ListPurchasesDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.purchase.findMany({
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
      this.prisma.purchase.count({ where: { organizationId } })
    ]);

    return {
      data,
      meta: { total, page, limit }
    };
  }
}