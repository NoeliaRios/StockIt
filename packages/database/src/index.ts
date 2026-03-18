// 1. Exportamos todo lo que Prisma generó automáticamente
// Asegúrate de que la ruta hacia la carpeta 'generated' sea la correcta
export * from './generated/index.js';

// 2. Opcionalmente, puedes exportar una instancia ya creada del cliente
import { PrismaClient } from './generated/index.js';

export const prisma = new PrismaClient();