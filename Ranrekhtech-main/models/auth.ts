import type { ObjectId } from "mongodb";

export type { AdminUser } from "./admin-user";
export interface AuthChallenge {
  _id: string;
  userId: ObjectId;
  expiresAt: Date;
  method?: "totp" | "email";
  secret?: string;
  codeHash?: string;
  codeExpiresAt?: Date;
  sentAt?: Date;
}
export interface AdminSession {
  _id: string;
  userId: ObjectId;
  expiresAt: Date;
}
export interface RateBucket {
  _id: string;
  count: number;
  resetAt: Date;
  expiresAt: Date;
}