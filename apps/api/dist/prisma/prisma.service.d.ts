import { INestApplication, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@stockflow/database";
export declare class PrismaService extends PrismaClient implements OnModuleInit {
    onModuleInit(): Promise<void>;
    enableShutdownHooks(app: INestApplication): Promise<void>;
}
