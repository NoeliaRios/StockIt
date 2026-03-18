import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { TenantGuard } from "../common/guards/tenant.guard";
import { RequestUser } from "../common/interfaces/request-user.interface";
import { ReportRangeDto } from "./dto/report-range.dto";
import { ReportsService } from "./reports.service";

@Controller("reports")
@UseGuards(JwtAuthGuard, TenantGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get("sales")
  getSales(@CurrentUser() user: RequestUser, @Query() query: ReportRangeDto) {
    return this.reportsService.getSalesReport(user.organizationId, query);
  }

  @Get("profit")
  getProfit(@CurrentUser() user: RequestUser, @Query() query: ReportRangeDto) {
    return this.reportsService.getProfitReport(user.organizationId, query);
  }
}