import { RequestUser } from "../common/interfaces/request-user.interface";
import { OrganizationsService } from "./organizations.service";
export declare class OrganizationsController {
    private readonly organizationsService;
    constructor(organizationsService: OrganizationsService);
    getCurrentOrganization(user: RequestUser): Promise<{
        id: string;
        createdAt: Date;
        name: string;
    }>;
}
