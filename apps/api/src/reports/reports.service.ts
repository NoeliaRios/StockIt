import { Injectable } from "@nestjs/common";
import { Prisma } from "@stockflow/database";
import { PrismaService } from "../prisma/prisma.service";
import { ReportRangeDto } from "./dto/report-range.dto";

export type TopProductProfit = {
  productId: string;
  name: string;
  sku: string;
  unitsSold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
};

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private buildDateFilter(range: ReportRangeDto): Prisma.DateTimeFilter | undefined {
    if (!range.from && !range.to) {
      return undefined;
    }

    return {
      ...(range.from ? { gte: new Date(range.from) } : {}),
      ...(range.to ? { lte: new Date(range.to) } : {})
    };
  }

  async getSalesReport(organizationId: string, range: ReportRangeDto) {
    const createdAtFilter = this.buildDateFilter(range);

    const sales = await this.prisma.sale.findMany({
      where: {
        organizationId,
        ...(createdAtFilter ? { createdAt: createdAtFilter } : {})
      },
      select: {
        id: true,
        totalPrice: true,
        createdAt: true
      },
      orderBy: { createdAt: "asc" }
    });

    const totalSalesAmount = sales.reduce((sum, sale) => sum + Number(sale.totalPrice), 0);

    const byDayMap = new Map<string, number>();
    for (const sale of sales) {
      const day = sale.createdAt.toISOString().slice(0, 10);
      const prev = byDayMap.get(day) ?? 0;
      byDayMap.set(day, prev + Number(sale.totalPrice));
    }

    return {
      summary: {
        totalSalesAmount,
        totalSalesCount: sales.length
      },
      daily: [...byDayMap.entries()].map(([date, amount]) => ({
        date,
        amount
      }))
    };
  }

  async getProfitReport(organizationId: string, range: ReportRangeDto) {
    const createdAtFilter = this.buildDateFilter(range);

    const sales = await this.prisma.sale.findMany({
      where: {
        organizationId,
        ...(createdAtFilter ? { createdAt: createdAtFilter } : {})
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                cost: true
              }
            }
          }
        }
      }
    });

    let revenue = 0;
    let cogs = 0;
    let itemsSold = 0;

    const byProduct = new Map<string, TopProductProfit>();

    for (const sale of sales) {
      for (const item of sale.items) {
        const lineRevenue = item.quantity * Number(item.price);
        const lineCogs = item.quantity * Number(item.product.cost);

        revenue += lineRevenue;
        cogs += lineCogs;
        itemsSold += item.quantity;

        const existing = byProduct.get(item.productId) ?? {
          productId: item.product.id,
          name: item.product.name,
          sku: item.product.sku,
          unitsSold: 0,
          revenue: 0,
          cogs: 0,
          grossProfit: 0
        };

        existing.unitsSold += item.quantity;
        existing.revenue += lineRevenue;
        existing.cogs += lineCogs;
        existing.grossProfit = existing.revenue - existing.cogs;

        byProduct.set(item.productId, existing);
      }
    }

    const grossProfit = revenue - cogs;
    const grossMarginPct = revenue > 0 ? (grossProfit / revenue) * 100 : 0;
    const topProducts = [...byProduct.values()]
      .sort((a, b) => b.grossProfit - a.grossProfit)
      .slice(0, 5);

    return {
      revenue,
      cogs,
      grossProfit,
      grossMarginPct,
      salesCount: sales.length,
      itemsSold,
      topProducts,
      period: {
        from: range.from ?? null,
        to: range.to ?? null
      }
    };
  }
}


