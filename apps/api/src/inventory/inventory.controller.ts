import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { TenantGuard } from "../common/guards/tenant.guard";
import { RequestUser } from "../common/interfaces/request-user.interface";
import { ListMovementsDto } from "./dto/list-movements.dto";
import { InventoryService } from "./inventory.service";

@Controller("inventory")
@UseGuards(JwtAuthGuard, TenantGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get("movements")
  listMovements(@CurrentUser() user: RequestUser, @Query() query: ListMovementsDto) {
    return this.inventoryService.listMovements(user.organizationId, query);
  }

  @Get("alerts")
  listAlerts(@CurrentUser() user: RequestUser) {
    return this.inventoryService.listLowStockAlerts(user.organizationId);
  }
}