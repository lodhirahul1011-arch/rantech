import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { LeadModel } from "@/models";

import { AuthError, clientIP, reserve } from "@/lib/rate-limit";
import { services } from "@/lib/public/packages";

const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email().transform((value) => value.toLowerCase()),
  website: z.literal("").optional(),
  company: z.string().trim().max(160).default(""),
  timeline: z.string().trim().max(100).default(""),
  phone: z
    .string()
    .trim()
    .regex(/^(?:[+0-9(). -]{7,30})?$/)
    .refine(
      (v) => !v || v.replace(/\D/g, "").length >= 7,
      "Enter a valid phone number",
    )
    .default(""),
  message: z.string().trim().min(20).max(10000),
  source: z.literal("contact").default("contact"),
  service: z.string().refine((v) => services.includes(v), "Select a service"),
  budget: z.string().trim().max(100).default(""),
  preferredContact: z.string().trim().max(50).default(""),
});

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json(
          { error: "Invalid request origin." },
          { status: 403 },
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 },
      );
    }
  }

  let payload: z.infer<typeof leadSchema>;
  try {
    payload = leadSchema.parse(await request.json());
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Please check the form details." },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  try {
    await reserve("enquiry-ip", clientIP(request.headers), 12);
    await reserve("enquiry-email", payload.email, 4);
    await connectDB();
    delete payload.website; // Honeypot is never part of the stored record.
    await LeadModel.create(payload);
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    return NextResponse.json(
      { error: "We could not save your enquiry. Please contact us directly." },
      { status: 503 },
    );
  }
  return NextResponse.json({ success: true }, { status: 201 });
}
