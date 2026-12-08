import { NextRequest, NextResponse } from "next/server";

// Lindungi /dashboard dengan Basic Auth
export function middleware(req: NextRequest) {
  const user = process.env.DASHBOARD_USER || "admin";
  const pass = process.env.DASHBOARD_PASSWORD;
  if (!pass) return new NextResponse("DASHBOARD_PASSWORD belum diset", { status: 500 });

  const auth = req.headers.get("authorization") || "";
  const [scheme, encoded] = auth.split(" ");
  if (scheme === "Basic" && encoded) {
    const [u, p] = atob(encoded).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Perlu login", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="dashboard"' },
  });
}

export const config = { matcher: ["/dashboard/:path*", "/dashboard"] };
