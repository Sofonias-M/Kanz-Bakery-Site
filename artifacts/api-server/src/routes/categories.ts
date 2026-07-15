import { Router } from "express";
import { db, categoriesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { menuItemsTable } from "@workspace/db";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    const counts = await db
      .select({ categoryId: menuItemsTable.categoryId, count: sql<number>`count(*)::int` })
      .from(menuItemsTable)
      .groupBy(menuItemsTable.categoryId);

    const countMap = new Map(counts.map((c) => [c.categoryId, c.count]));

    const result = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      itemCount: countMap.get(cat.id) ?? 0,
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list categories");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
