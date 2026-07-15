import { Router } from "express";
import { db, ratingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateRatingBody, GetMenuItemRatingsParams } from "@workspace/api-zod";

const router = Router();

router.get("/menu-items/:id/ratings", async (req, res): Promise<void> => {
  try {
    const parsed = GetMenuItemRatingsParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }

    const ratings = await db
      .select()
      .from(ratingsTable)
      .where(eq(ratingsTable.menuItemId, parsed.data.id))
      .orderBy(ratingsTable.createdAt);

    res.json(
      ratings.map((r) => ({
        id: r.id,
        menuItemId: r.menuItemId,
        stars: r.stars,
        reviewerName: r.reviewerName,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to get ratings");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/ratings", async (req, res): Promise<void> => {
  try {
    const parsed = CreateRatingBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid rating data" });
      return;
    }

    const { stars } = parsed.data;
    if (stars < 1 || stars > 5) {
      res.status(400).json({ error: "Stars must be between 1 and 5" });
      return;
    }

    const [rating] = await db
      .insert(ratingsTable)
      .values({
        menuItemId: parsed.data.menuItemId,
        stars: parsed.data.stars,
        reviewerName: parsed.data.reviewerName,
        comment: parsed.data.comment,
      })
      .returning();

    res.status(201).json({
      id: rating.id,
      menuItemId: rating.menuItemId,
      stars: rating.stars,
      reviewerName: rating.reviewerName,
      comment: rating.comment,
      createdAt: rating.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create rating");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
