import { Router } from "express";
import { getDb } from "../db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const db = getDb();
    if (!db) return res.status(503).json({ error: "DB not connected" });
    const items = await db
      .collection("items")
      .find({})
      .sort({ _id: -1 })
      .limit(100)
      .toArray();
    res.json(items);
  } catch (e) {
    next(e);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const db = getDb();
    if (!db) return res.status(503).json({ error: "DB not connected" });
    const { name } = req.body || {};
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "name is required (string)" });
    }
    const doc = { name, createdAt: new Date() };
    const result = await db.collection("items").insertOne(doc);
    res.status(201).json({ _id: result.insertedId, ...doc });
  } catch (e) {
    next(e);
  }
});

export default router;
