import { pgTable, serial, text, numeric, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  type: text("type").notNull().$type<"regular" | "bulk" | "catering">(),
  status: text("status").notNull().default("pending").$type<"pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled">(),
  items: json("items").notNull().$type<Array<{
    menuItemId: number;
    menuItemName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    specialInstructions?: string;
  }>>(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  deliveryDate: text("delivery_date").notNull(),
  deliveryAddress: text("delivery_address"),
  eventDescription: text("event_description"),
  guestCount: integer("guest_count"),
  specialRequests: text("special_requests"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
