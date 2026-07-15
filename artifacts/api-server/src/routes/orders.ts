import { Router } from "express";
import { db, ordersTable, menuItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateOrderBody, GetOrderParams } from "@workspace/api-zod";

const router = Router();

function serializeOrder(order: typeof ordersTable.$inferSelect) {
  return {
    id: order.id,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    type: order.type,
    status: order.status,
    items: order.items as any[],
    totalAmount: parseFloat(order.totalAmount as string),
    deliveryDate: order.deliveryDate,
    deliveryAddress: order.deliveryAddress,
    eventDescription: order.eventDescription,
    guestCount: order.guestCount,
    specialRequests: order.specialRequests,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res) => {
  try {
    const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
    res.json(orders.map(serializeOrder));
  } catch (err) {
    req.log.error({ err }, "Failed to list orders");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  try {
    const parsed = GetOrderParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }

    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, parsed.data.id));
    if (!order) { res.status(404).json({ error: "Order not found" }); return; }

    res.json(serializeOrder(order));
  } catch (err) {
    req.log.error({ err }, "Failed to get order");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", async (req, res): Promise<void> => {
  try {
    const parsed = CreateOrderBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid order data" });
      return;
    }

    const data = parsed.data;

    // Validate all menu items exist and compute totals
    const menuItems = await Promise.all(
      data.items.map(async (item) => {
        const [found] = await db
          .select()
          .from(menuItemsTable)
          .where(eq(menuItemsTable.id, item.menuItemId));
        return { input: item, record: found };
      })
    );

    const missingItem = menuItems.find((mi) => !mi.record);
    if (missingItem) {
      res.status(400).json({ error: `Menu item ${missingItem.input.menuItemId} not found` });
      return;
    }

    const orderItems = menuItems.map(({ input, record }) => {
      const unitPrice = parseFloat(record!.price as string);
      const subtotal = unitPrice * input.quantity;
      return {
        menuItemId: input.menuItemId,
        menuItemName: record!.name,
        quantity: input.quantity,
        unitPrice,
        subtotal,
        specialInstructions: input.specialInstructions,
      };
    });

    const totalAmount = orderItems.reduce((sum, i) => sum + i.subtotal, 0);

    const [order] = await db
      .insert(ordersTable)
      .values({
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        type: data.type as "regular" | "bulk" | "catering",
        status: "pending",
        items: orderItems,
        totalAmount: String(totalAmount.toFixed(2)),
        deliveryDate: data.deliveryDate instanceof Date ? data.deliveryDate.toISOString().split("T")[0] : String(data.deliveryDate),
        deliveryAddress: data.deliveryAddress,
        eventDescription: data.eventDescription,
        guestCount: data.guestCount,
        specialRequests: data.specialRequests,
      })
      .returning();

    res.status(201).json(serializeOrder(order));
  } catch (err) {
    req.log.error({ err }, "Failed to create order");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
