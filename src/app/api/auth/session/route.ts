import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PORTAL_COOKIE, verifySession } from "@/lib/portalAuth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PORTAL_COOKIE)?.value;
  const session = await verifySession(token);
  return NextResponse.json(
    { session },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
