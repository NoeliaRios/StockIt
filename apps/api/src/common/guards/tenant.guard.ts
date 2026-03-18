import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { RequestUser } from "../interfaces/request-user.interface";

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: RequestUser }>();

    if (!request.user?.organizationId) {
      throw new UnauthorizedException("Tenant context not found in token");
    }

    return true;
  }
}