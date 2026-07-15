import { Router } from "express";
import { db, menuItemsTable, categoriesTable, ratingsTable } from "@workspace/db";
import { eq, and, sql, desc } from "drizzle-orm";
import {
  ListMenuItemsQueryParams,
  CreateMenuItemBody,
  GetMenuItemParams,
} from "@workspace/api-zod";

const router = Router();

async function enrichMenuItems(items: typeof menuItemsTable.$inferSelect[]) {
  if (items.length === 0) return [];

  const categories = await db.select().from(categoriesTable);
  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const ratingStats = await db
    .select({
      menuItemId: ratingsTable.menuItemId,
      avg: sql<number>`avg(${ratingsTable.stars})::numeric(3,2)`,
      count: sql<number>`count(*)::int`,
    })
    .from(ratingsTable)
    .groupBy(ratingsTable.menuItemId);
  const ratingMap = new Map(ratingStats.map((r) => [r.menuItemId, r]));

  return items.map((item) => {
    const rating = ratingMap.get(item.id);
    return {
      id: item.id,
      name: item.name,
      description: item.description,
      price: parseFloat(item.price as string),
      categoryId: item.categoryId,
      categoryName: catMap.get(item.categoryId) ?? "Uncategorized",
      imageUrl: item.imageUrl,
      averageRating: rating ? parseFloat(String(rating.avg)) : 0,
      ratingCount: rating?.count ?? 0,
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
      tags: item.tags ?? [],
    };
  });
}

router.get("/menu-items", async (req, res): Promise<void> => {
  try {
    const parsed = ListMenuItemsQueryParams.safeParse({
      categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
      featured: req.query.featured !== undefined ? req.query.featured === "true" : undefined,
    });

    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query params" });
      return;
    }

    const { categoryId, featured } = parsed.data;
    const conditions = [];
    if (categoryId !== undefined) conditions.push(eq(menuItemsTable.categoryId, categoryId));
    if (featured !== undefined) conditions.push(eq(menuItemsTable.isFeatured, featured));

    const items = conditions.length > 0
      ? await db.select().from(menuItemsTable).where(and(...conditions))
      : await db.select().from(menuItemsTable);

    const enriched = await enrichMenuItems(items);
    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "Failed to list menu items");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/menu-items", async (req, res): Promise<void> => {
  try {
    const parsed = CreateMenuItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const [item] = await db.insert(menuItemsTable).values({
      name: parsed.data.name,
      description: parsed.data.description,
      price: String(parsed.data.price),
      categoryId: parsed.data.categoryId,
      imageUrl: parsed.data.imageUrl,
      isAvailable: parsed.data.isAvailable ?? true,
      isFeatured: parsed.data.isFeatured ?? false,
      tags: parsed.data.tags ?? [],
    }).returning();

    const [enriched] = await enrichMenuItems([item]);
    res.status(201).json(enriched);
  } catch (err) {
    req.log.error({ err }, "Failed to create menu item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/menu-items/:id", async (req, res): Promise<void> => {
  try {
    const parsed = GetMenuItemParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }

    const [item] = await db.select().from(menuItemsTable).where(eq(menuItemsTable.id, parsed.data.id));
    if (!item) {
      res.status(404).json({ error: "Menu item not found" });
      return;
    }

    const [enriched] = await enrichMenuItems([item]);
    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "Failed to get menu item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/menu/summary", async (req, res) => {
  try {
    const allItems = await db.select().from(menuItemsTable);
    const categories = await db.select().from(categoriesTable);
    const enriched = await enrichMenuItems(allItems);

    const featured = enriched.filter((i) => i.isFeatured).slice(0, 6);
    const topRated = [...enriched]
      .filter((i) => i.ratingCount > 0)
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 6);

    res.json({
      totalItems: allItems.length,
      totalCategories: categories.length,
      featuredItems: featured,
      topRatedItems: topRated,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get menu summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
