import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { LeadModel } from "@/models";
import { clientIP, reserve, refund } from "@/lib/rate-limit";

const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email().transform(value => value.toLowerCase()),
  phone: z.string().trim().max(50).default(""),
  company: z.string().trim().max(200).default(""),
  service: z.string().trim().max(200).default(""),
  budget: z.string().trim().max(200).default(""),
  timeline: z.string().trim().max(200).default(""),
  website: z.string().trim().max(200).default(""),
  message: z.string().trim().min(20).max(10000),
  source: z.enum(["contact", "quick-enquiry"]).default("contact"),
});

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }

  let payload: z.infer<typeof leadSchema>;
  try {
    payload = leadSchema.parse(await request.json());
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message || "Please check the form details." }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (payload.website) return NextResponse.json({ success: true }, { status: 201 });

  let reservation: Awaited<ReturnType<typeof reserve>> | null = null;
  try {
    reservation = await reserve("lead", clientIP(request.headers), 5);
  } catch (error) {
    if (error instanceof Error && "status" in error) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    throw error;
  }

  try {
    await connectDB();
    await LeadModel.create(payload);
  } catch (error) {
    if (reservation) await refund(reservation);
    throw error;
  }
  return NextResponse.json({ success: true }, { status: 201 });
}
