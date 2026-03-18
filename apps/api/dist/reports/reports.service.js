"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    buildDateFilter(range) {
        if (!range.from && !range.to) {
            return undefined;
        }
        return {
            ...(range.from ? { gte: new Date(range.from) } : {}),
            ...(range.to ? { lte: new Date(range.to) } : {})
        };
    }
    async getSalesReport(organizationId, range) {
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
        const byDayMap = new Map();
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
    async getProfitReport(organizationId, range) {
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
        const byProduct = new Map();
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
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map