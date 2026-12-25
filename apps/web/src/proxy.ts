import { type NextRequest, NextResponse } from "next/server";

// `next dev` only: the team's local app reaches the production API (API_URL) with the team key in .env.local.
// The deployed site never uses this: Vercel sends /api straight to the API with its own secret (vercel.json).
export function proxy(request: NextRequest) {
  const teamKey = process.env.TEAM_KEY;
  if (process.env.NODE_ENV !== "development" || !teamKey) return NextResponse.next();
  const headers = new Headers(request.headers);
  headers.set("x-team-key", teamKey);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/api/:path*" };
