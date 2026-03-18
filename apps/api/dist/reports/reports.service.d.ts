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
export declare class ReportsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private buildDateFilter;
    getSalesReport(organizationId: string, range: ReportRangeDto): Promise<{
        summary: {
            totalSalesAmount: number;
            totalSalesCount: number;
        };
        daily: {
            date: string;
            amount: number;
        }[];
    }>;
    getProfitReport(organizationId: string, range: ReportRangeDto): Promise<{
        revenue: number;
        cogs: number;
        grossProfit: number;
        grossMarginPct: number;
        salesCount: number;
        itemsSold: number;
        topProducts: TopProductProfit[];
        period: {
            from: string | null;
            to: string | null;
        };
    }>;
}
