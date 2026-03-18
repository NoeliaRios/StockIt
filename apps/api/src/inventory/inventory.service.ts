import { BadRequestException, Injectable } from "@nestjs/common";
import { MovementType, Prisma } from "@stockflow/database";
import { PrismaService } from "../prisma/prisma.service";
import { ListMovementsDto } from "./dto/list-movements.dto";

export interface StockCheckItem {
  productId: string;
  quantity: number;
}

export interface InventoryAlert {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  minStock: number;
  shortage: number;
  severity: "OUT_OF_STOCK" | "LOW_STOCK";
}

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async applyPurchase(
    organizationId: string,
    productId: string,
    quantity: number,
    referenceId: string,
    tx: Prisma.TransactionClient
  ) {
    await tx.stockMovement.create({
      data: {
        organizationId,
        productId,
        type: MovementType.PURCHASE,
        quantity,
        referenceId
      }
    });

    await tx.product.updateMany({
      where: { id: productId, organizationId },
      data: { currentStock: { increment: quantity } }
    });
  }

  async applySale(
    organizationId: string,
    productId: string,
    quantity: number,
    referenceId: string,
    tx: Prisma.TransactionClient
  ) {
    const updateResult = await tx.product.updateMany({
      where: {
        id: productId,
        organizationId,
        currentStock: { gte: quantity }
      },
      data: {
        currentStock: { decrement: quantity }
      }
    });

    if (updateResult.count === 0) {
      throw new BadRequestException(`Insufficient stock for product ${productId}`);
    }

    await tx.stockMovement.create({
      data: {
        organizationId,
        productId,
        type: MovementType.SALE,
        quantity: -quantity,
        referenceId
      }
    });
  }

  async checkStockAvailability(organizationId: string, items: StockCheckItem[]) {
    const ids = items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { organizationId, id: { in: ids } },
      select: { id: true, currentStock: true }
    });

    const stockMap = new Map(products.map((product) => [product.id, product.currentStock]));

    for (const item of items) {
      const available = stockMap.get(item.productId) ?? 0;
      if (available < item.quantity) {
        throw new BadRequestException(`Insufficient stock for product ${item.productId}`);
      }
    }
  }

  async listMovements(organizationId: string, dto: ListMovementsDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const where: Prisma.StockMovementWhereInput = {
      organizationId,
      ...(dto.productId ? { productId: dto.productId } : {}),
      ...(dto.type ? { type: dto.type } : {}),
      ...(dto.from || dto.to
        ? {
            createdAt: {
              ...(dto.from ? { gte: new Date(dto.from) } : {}),
              ...(dto.to ? { lte: new Date(dto.to) } : {})
            }
          }
        : {})
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.stockMovement.findMany({
        where,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.stockMovement.count({ where })
    ]);

    return {
      data,
      meta: { total, page, limit }
    };
  }

  async listLowStockAlerts(organizationId: string): Promise<InventoryAlert[]> {
    const products = await this.prisma.product.findMany({
      where: { organizationId },
      select: {
        id: true,
        name: true,
        sku: true,
        currentStock: true,
        minStock: true
      },
      orderBy: { currentStock: "asc" }
    });

    return products
      .filter((product) => product.currentStock <= product.minStock)
      .map((product) => ({
        ...product,
        shortage: Math.max(product.minStock - product.currentStock, 0),
        severity: product.currentStock === 0 ? "OUT_OF_STOCK" : "LOW_STOCK"
      }));
  }
}