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
exports.SalesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const inventory_service_1 = require("../inventory/inventory.service");
let SalesService = class SalesService {
    prisma;
    inventoryService;
    constructor(prisma, inventoryService) {
        this.prisma = prisma;
        this.inventoryService = inventoryService;
    }
    async create(organizationId, dto) {
        const productIds = [...new Set(dto.items.map((item) => item.productId))];
        const products = await this.prisma.product.findMany({
            where: { organizationId, id: { in: productIds } },
            select: { id: true }
        });
        if (products.length !== productIds.length) {
            throw new common_1.BadRequestException("One or more products do not belong to this organization");
        }
        await this.inventoryService.checkStockAvailability(organizationId, dto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity
        })));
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
                await this.inventoryService.applySale(organizationId, item.productId, item.quantity, sale.id, tx);
            }
            return sale;
        });
    }
    async findAll(organizationId, dto) {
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
};
exports.SalesService = SalesService;
exports.SalesService = SalesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        inventory_service_1.InventoryService])
], SalesService);
//# sourceMappingURL=sales.service.js.map