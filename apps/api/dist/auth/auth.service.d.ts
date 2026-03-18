import { JwtService } from "@nestjs/jwt";
import { LoginDto } from "./dto/login.dto";
import { PrismaService } from "../prisma/prisma.service";
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            userId: string;
            organizationId: string;
            role: import("@stockflow/database").$Enums.UserRole;
        };
    }>;
}
