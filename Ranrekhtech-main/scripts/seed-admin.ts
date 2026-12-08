import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { hash } from "bcryptjs";
import { AdminUserModel } from "../models/admin-user";
import { seedSchema } from "../lib/auth/schemas";

loadEnvConfig(process.cwd());
async function main() {
  const input = seedSchema.parse({
    email: process.env.SUPER_ADMIN_EMAIL,
    username: process.env.SUPER_ADMIN_USERNAME,
    password: process.env.SUPER_ADMIN_PASSWORD,
  });
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) throw new Error("AUTH_SECRET requires at least 32 characters.");
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db!;
  const users = db.collection("admin_users");
  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ username: 1 }, { unique: true });
  for (const name of ["auth_challenges", "admin_sessions", "auth_limits"]) {
    await db.collection(name).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  }
  // A unique bootstrap key makes concurrent seeds safe and disallows a second bootstrap admin.
  await users.createIndex({ bootstrap: 1 }, { unique: true, partialFilterExpression: { bootstrap: true } });
  if (await users.findOne({ role: "super-admin" })) {
    console.log("A super-admin already exists. No users or credentials were changed.");
    return;
  }
  await AdminUserModel.create({
    email: input.email, username: input.username, passwordHash: await hash(input.password, 12),
    role: "super-admin", active: true, bootstrap: true, twoFactorEnabled: false,
  });
  console.log("First super-admin created. Choose and verify MFA during the first login.");
}
main().catch(() => {
  console.error("Seed failed. Check the environment, password requirements, indexes and database access.");
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());