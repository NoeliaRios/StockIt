import { PrismaClient, MovementType, UserRole } from "../src/generated";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ORGANIZATION_NAME = "Demo Bakery";
const ADMIN_EMAIL = "admin@stockflow.local";

const SEED_PRODUCTS = [
  { name: "Sourdough Bread", sku: "BRD-001", price: 6.5, cost: 2.5, minStock: 10 },
  { name: "Croissant", sku: "PAS-001", price: 3.25, cost: 1.1, minStock: 20 },
  { name: "Chocolate Cake", sku: "CAK-001", price: 28, cost: 10, minStock: 4 },
  { name: "Fresh Pasta", sku: "PST-001", price: 8.75, cost: 3.2, minStock: 15 },
  { name: "Blueberry Muffin", sku: "MUF-001", price: 4.1, cost: 1.5, minStock: 18 }
] as const;

const PURCHASE_BLUEPRINT = {
  supplierName: "Main Supplier",
  items: [
    { sku: "BRD-001", quantity: 25, cost: 2.5 },
    { sku: "PAS-001", quantity: 40, cost: 1.1 },
    { sku: "CAK-001", quantity: 8, cost: 10 },
    { sku: "PST-001", quantity: 30, cost: 3.2 },
    { sku: "MUF-001", quantity: 35, cost: 1.5 }
  ]
} as const;

const SALE_BLUEPRINT = {
  items: [
    { sku: "BRD-001", quantity: 5, price: 6.5 },
    { sku: "PAS-001", quantity: 10, price: 3.25 },
    { sku: "PST-001", quantity: 6, price: 8.75 }
  ]
} as const;

function approximatelyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.000001;
}

async function main() {
  console.log("\u{1F331} Seeding database...");

  const organization = await prisma.organization.upsert({
    where: { name: ORGANIZATION_NAME },
    update: {},
    create: { name: ORGANIZATION_NAME }
  });
  console.log(" Organization ready");

  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      email: ADMIN_EMAIL,
      passwordHash,
      role: UserRole.ADMIN,
      organizationId: organization.id
    }
  });
  console.log(" User ready");

  const productsBySku = new Map<string, { id: string }>();

  for (const product of SEED_PRODUCTS) {
    const upsertedProduct = await prisma.product.upsert({
      where: {
        organizationId_sku: {
          organizationId: organization.id,
          sku: product.sku
        }
      },
      update: {},
      create: {
        name: product.name,
        sku: product.sku,
        price: product.price,
        cost: product.cost,
        minStock: product.minStock,
        currentStock: 0,
        organizationId: organization.id
      }
    });

    productsBySku.set(product.sku, { id: upsertedProduct.id });
  }
  console.log(" Products ready");

  const purchaseItems = PURCHASE_BLUEPRINT.items.map((item) => {
    const product = productsBySku.get(item.sku);
    if (!product) {
      throw new Error(`Missing product for purchase SKU: ${item.sku}`);
    }

    return {
      productId: product.id,
      quantity: item.quantity,
      cost: item.cost,
      sku: item.sku
    };
  });

  const totalPurchaseCost = purchaseItems.reduce((acc, item) => acc + item.quantity * item.cost, 0);

  const existingPurchases = await prisma.purchase.findMany({
    where: {
      organizationId: organization.id,
      supplierName: PURCHASE_BLUEPRINT.supplierName,
      totalCost: totalPurchaseCost
    },
    include: {
      items: {
        include: {
          product: {
            select: { sku: true }
          }
        }
      }
    }
  });

  const matchingPurchase = existingPurchases.find((purchase) => {
    if (purchase.items.length !== purchaseItems.length) {
      return false;
    }

    return purchaseItems.every((seedItem) => {
      return purchase.items.some((savedItem) => {
        return (
          savedItem.product.sku === seedItem.sku &&
          savedItem.quantity === seedItem.quantity &&
          approximatelyEqual(Number(savedItem.cost), seedItem.cost)
        );
      });
    });
  });

  if (!matchingPurchase) {
    await prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.create({
        data: {
          organizationId: organization.id,
          supplierName: PURCHASE_BLUEPRINT.supplierName,
          totalCost: totalPurchaseCost,
          items: {
            create: purchaseItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              cost: item.cost
            }))
          }
        }
      });

      for (const item of purchaseItems) {
        await tx.stockMovement.create({
          data: {
            organizationId: organization.id,
            productId: item.productId,
            type: MovementType.PURCHASE,
            quantity: item.quantity,
            referenceId: purchase.id
          }
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { increment: item.quantity } }
        });
      }
    });

    console.log(" Purchases created");
  }

  const saleItems = SALE_BLUEPRINT.items.map((item) => {
    const product = productsBySku.get(item.sku);
    if (!product) {
      throw new Error(`Missing product for sale SKU: ${item.sku}`);
    }

    return {
      productId: product.id,
      quantity: item.quantity,
      price: item.price,
      sku: item.sku
    };
  });

  const totalSalePrice = saleItems.reduce((acc, item) => acc + item.quantity * item.price, 0);

  const existingSales = await prisma.sale.findMany({
    where: {
      organizationId: organization.id,
      totalPrice: totalSalePrice
    },
    include: {
      items: {
        include: {
          product: {
            select: { sku: true }
          }
        }
      }
    }
  });

  const matchingSale = existingSales.find((sale) => {
    if (sale.items.length !== saleItems.length) {
      return false;
    }

    return saleItems.every((seedItem) => {
      return sale.items.some((savedItem) => {
        return (
          savedItem.product.sku === seedItem.sku &&
          savedItem.quantity === seedItem.quantity &&
          approximatelyEqual(Number(savedItem.price), seedItem.price)
        );
      });
    });
  });

  if (!matchingSale) {
    await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          organizationId: organization.id,
          totalPrice: totalSalePrice,
          items: {
            create: saleItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price
            }))
          }
        }
      });

      for (const item of saleItems) {
        await tx.stockMovement.create({
          data: {
            organizationId: organization.id,
            productId: item.productId,
            type: MovementType.SALE,
            quantity: -item.quantity,
            referenceId: sale.id
          }
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { decrement: item.quantity } }
        });
      }
    });

    console.log(" Sales created");
  }

  console.log(" Seed completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

