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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("@stockflow/database");
const prisma_service_1 = require("../prisma/prisma.service");
let InventoryService = class InventoryService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async applyPurchase(organizationId, productId, quantity, referenceId, tx) {
        await tx.stockMovement.create({
            data: {
                organizationId,
                productId,
                type: database_1.MovementType.PURCHASE,
                quantity,
                referenceId
            }
        });
        await tx.product.updateMany({
            where: { id: productId, organizationId },
            data: { currentStock: { increment: quantity } }
        });
    }
    async applySale(organizationId, productId, quantity, referenceId, tx) {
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
            throw new common_1.BadRequestException(`Insufficient stock for product ${productId}`);
        }
        await tx.stockMovement.create({
            data: {
                organizationId,
                productId,
                type: database_1.MovementType.SALE,
                quantity: -quantity,
                referenceId
            }
        });
    }
    async checkStockAvailability(organizationId, items) {
        const ids = items.map((item) => item.productId);
        const products = await this.prisma.product.findMany({
            where: { organizationId, id: { in: ids } },
            select: { id: true, currentStock: true }
        });
        const stockMap = new Map(products.map((product) => [product.id, product.currentStock]));
        for (const item of items) {
            const available = stockMap.get(item.productId) ?? 0;
            if (available < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for product ${item.productId}`);
            }
        }
    }
    async listMovements(organizationId, dto) {
        const page = dto.page ?? 1;
        const limit = dto.limit ?? 20;
        const where = {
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
    async listLowStockAlerts(organizationId) {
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
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map