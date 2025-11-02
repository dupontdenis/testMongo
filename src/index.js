import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectMongo, getDb, pingMongo } from "./db.js";
import itemsRouter from "./routes/items.js";

dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = process.env.DB_NAME || "testdb";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({ name: "test-mongo-express", status: "ok" });
});

app.get("/health", async (req, res) => {
  const db = getDb();
  if (!db) {
    return res.status(200).json({ app: "ok", db: "not-connected" });
  }
  const ping = await pingMongo();
  res
    .status(200)
    .json({ app: "ok", db: ping.ok === 1 ? "ok" : "error", details: ping });
});

app.use("/items", itemsRouter);

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

async function start() {
  try {
    await connectMongo(MONGODB_URI, DB_NAME);
    console.log(`Connected to MongoDB at ${MONGODB_URI}, db=${DB_NAME}`);
  } catch (e) {
    console.warn(
      `MongoDB not connected: ${e.message}. The API will start; endpoints that rely on DB will return 503 until MongoDB is available.`
    );
  }

  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

start();
