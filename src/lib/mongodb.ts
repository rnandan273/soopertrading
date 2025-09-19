import { MongoClient } from "mongodb";

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

export async function getMongoClient(): Promise<MongoClient> {
  if (client) return client;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Please add it to your environment variables.");
  }

  if (!clientPromise) {
    clientPromise = MongoClient.connect(uri, {
      // options can be added here if needed
    } as any);
  }

  client = await clientPromise;
  return client;
}

export async function getDb(dbName?: string) {
  const cli = await getMongoClient();
  // If dbName is not provided, MongoDB driver uses the DB from the connection string
  return dbName ? cli.db(dbName) : cli.db();
}