import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            userId: string;
            organizationId: string;
            role: import("@stockflow/database").$Enums.UserRole;
        };
    }>;
}
