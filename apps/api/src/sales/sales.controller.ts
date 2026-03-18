import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { UserRole } from "@stockflow/database";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { TenantGuard } from "../common/guards/tenant.guard";
import { RequestUser } from "../common/interfaces/request-user.interface";
import { CreateSaleDto } from "./dto/create-sale.dto";
import { ListSalesDto } from "./dto/list-sales.dto";
import { SalesService } from "./sales.service";

@Controller("sales")
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateSaleDto) {
    return this.salesService.create(user.organizationId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: RequestUser, @Query() query: ListSalesDto) {
    return this.salesService.findAll(user.organizationId, query);
  }
}