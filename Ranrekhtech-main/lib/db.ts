import "server-only";
import { setServers } from "node:dns";
import mongoose from "mongoose";

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var ranrekMongoose: MongooseCache | undefined;
}

const cache = globalThis.ranrekMongoose ??= { connection: null, promise: null };

/** Reuses one connection/pending connection per warm serverless instance. */
export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI must be configured on the server.");
  if (cache.connection?.connection.readyState === 1) return cache.connection;

  if (!cache.promise) {
    const dnsServers = process.env.MONGODB_DNS_SERVERS
      ?.split(",")
      .map((server) => server.trim())
      .filter(Boolean);
    if (dnsServers?.length) setServers(dnsServers);

    cache.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cache.connection = await cache.promise;
    return cache.connection;
  } catch (error) {
    cache.connection = null;
    throw error;
  } finally {
    cache.promise = null;
  }
}
