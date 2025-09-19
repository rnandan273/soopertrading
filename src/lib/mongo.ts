import { MongoClient, Db } from "mongodb";

let client: MongoClient | null = null;
let db: Db | null = null;

// Cache across hot reloads in dev
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient | null;
  _mongoDb?: Db | null;
};

export const getDb = async (): Promise<Db> => {
  if (db) return db;
  if (globalForMongo._mongoDb) return (db = globalForMongo._mongoDb);

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB;

  if (!uri || !dbName) {
    throw new Error(
      "Missing MongoDB environment variables. Please set MONGODB_URI and MONGODB_DB."
    );
  }

  if (!client) {
    client = globalForMongo._mongoClient ?? new MongoClient(uri, {
      // modern driver defaults are fine; leave options minimal
    });
    if (!globalForMongo._mongoClient) globalForMongo._mongoClient = client;
  }

  if (!client.topology?.isConnected()) {
    await client.connect();
  }

  db = globalForMongo._mongoDb ?? client.db(dbName);
  if (!globalForMongo._mongoDb) globalForMongo._mongoDb = db;
  return db;
};