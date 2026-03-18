import { PrismaService } from "../prisma/prisma.service";
export declare class OrganizationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findById(organizationId: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
    }>;
}
