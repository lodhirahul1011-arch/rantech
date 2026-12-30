import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { LeadModel } from "@/models";

const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email().transform(value => value.toLowerCase()),
  phone: z.string().trim().max(50).default(""),
  message: z.string().trim().min(20).max(10000),
  source: z.literal("contact").default("contact"),
  service: z.string().trim().max(100).default(""),
  budget: z.string().trim().max(100).default(""),
  preferredContact: z.string().trim().max(50).default(""),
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

  await connectDB();
  await LeadModel.create(payload);
  return NextResponse.json({ success: true }, { status: 201 });
}
