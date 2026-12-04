import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/server/auth-store";

export async function GET() {
  const user = await getCurrentSessionUser();
  return NextResponse.json({ user });
}
