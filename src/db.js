import { MongoClient } from "mongodb";

let client;
let db;

export async function connectMongo(uri, dbName) {
  if (!uri) throw new Error("MONGODB_URI is required");
  const options = {
    serverSelectionTimeoutMS: 2000,
    maxPoolSize: 10,
  };
  client = new MongoClient(uri, options);
  try {
    await client.connect();
    db = client.db(dbName || "testdb");
    return { client, db };
  } catch (err) {
    try {
      await client.close();
    } catch {}
    client = undefined;
    db = undefined;
    throw err;
  }
}

export function getDb() {
  return db;
}

export async function pingMongo() {
  if (!db) return { ok: 0, error: "not-connected" };
  try {
    const res = await db.command({ ping: 1 });
    return { ok: res.ok || 1 };
  } catch (e) {
    return { ok: 0, error: e.message };
  }
}

export async function closeMongo() {
  if (client) {
    await client.close();
    client = undefined;
    db = undefined;
  }
}
