import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { UserRole } from "@stockflow/database";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { TenantGuard } from "../common/guards/tenant.guard";
import { RequestUser } from "../common/interfaces/request-user.interface";
import { CreatePurchaseDto } from "./dto/create-purchase.dto";
import { ListPurchasesDto } from "./dto/list-purchases.dto";
import { PurchasesService } from "./purchases.service";

@Controller("purchases")
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@CurrentUser() user: RequestUser, @Body() dto: CreatePurchaseDto) {
    return this.purchasesService.create(user.organizationId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: RequestUser, @Query() query: ListPurchasesDto) {
    return this.purchasesService.findAll(user.organizationId, query);
  }
}