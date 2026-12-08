import type { AuditLog } from "@/models/audit-log";
import { connectDB } from "@/lib/db";
import type { AdminUser, AuthChallenge, AdminSession, RateBucket } from "@/models/auth";

export async function authStore() {
  const mongoose = await connectDB();
  const db = mongoose.connection.db!;
  return {
    users: db.collection<AdminUser>("admin_users"),
    challenges: db.collection<AuthChallenge>("auth_challenges"),
    sessions: db.collection<AdminSession>("admin_sessions"),
    limits: db.collection<RateBucket>("auth_limits"),
    audit: db.collection<Omit<AuditLog, "_id">>("audit_logs"),
  };
}