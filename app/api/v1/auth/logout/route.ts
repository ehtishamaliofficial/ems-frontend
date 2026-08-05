import { NextResponse } from "next/server";
import { destroyAuthSession } from "@/lib/session";

export async function POST() {
  await destroyAuthSession();
  return NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });
}
