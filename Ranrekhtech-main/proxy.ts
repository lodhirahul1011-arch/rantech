import { NextRequest, NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/auth/session";
import { AuthError, clientIP, reserve } from "@/lib/rate-limit";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/admin/login" || path.startsWith("/api/admin/auth/")) return NextResponse.next();
  try {
    const user = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!user) {
      return path.startsWith("/api/")
        ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        : NextResponse.redirect(new URL("/admin/login", request.url));
    }
    if (path.startsWith("/api/admin/")) {
      await reserve("admin-api-ip", clientIP(request.headers), 120, 60000);
      await reserve("admin-api-user", user._id.toHexString(), 120, 60000);
    }
    return NextResponse.next();
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: error.message }, { status: error.status });
    return new NextResponse("Admin access is temporarily unavailable.", { status: 503 });
  }
}
export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };