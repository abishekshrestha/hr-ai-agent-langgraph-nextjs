import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_ATLAS_URI as string;

// Cache the client on globalThis so dev hot reloads reuse one connection
// instead of opening a new pool on every module re-evaluation.
const globalWithMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
};

export function getMongoClient(): MongoClient {
  if (!globalWithMongo._mongoClient) {
    globalWithMongo._mongoClient = new MongoClient(uri);
  }
  return globalWithMongo._mongoClient;
}
