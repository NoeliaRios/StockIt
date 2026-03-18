import { UserRole } from "@stockflow/database";
export interface RequestUser {
    userId: string;
    organizationId: string;
    role: UserRole;
}
