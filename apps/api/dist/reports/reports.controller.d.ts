import { RequestUser } from "../common/interfaces/request-user.interface";
import { ReportRangeDto } from "./dto/report-range.dto";
import { ReportsService } from "./reports.service";
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getSales(user: RequestUser, query: ReportRangeDto): Promise<{
        summary: {
            totalSalesAmount: number;
            totalSalesCount: number;
        };
        daily: {
            date: string;
            amount: number;
        }[];
    }>;
    getProfit(user: RequestUser, query: ReportRangeDto): Promise<{
        revenue: number;
        cogs: number;
        grossProfit: number;
        grossMarginPct: number;
        salesCount: number;
        itemsSold: number;
        topProducts: import("./reports.service").TopProductProfit[];
        period: {
            from: string | null;
            to: string | null;
        };
    }>;
}
