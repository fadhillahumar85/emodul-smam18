import { NextResponse } from "next/server";
import { buildSessionCookieOptions, PORTAL_COOKIE } from "@/lib/portalAuth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PORTAL_COOKIE, "", buildSessionCookieOptions(0));
  return response;
}
