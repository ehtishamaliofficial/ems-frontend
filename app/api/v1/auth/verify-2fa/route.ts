import { NextRequest, NextResponse } from "next/server";
import { createAuthSession } from "@/lib/session";

const BACKEND_BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8080/api/v1";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const body = await request.json();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (authHeader) headers["Authorization"] = authHeader;

    const backendRes = await fetch(`${BACKEND_BASE_URL}/auth/verify-2fa`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const data = await backendRes.json();

    if (backendRes.ok && data.success && data.data?.accessToken) {
      await createAuthSession(data.data.accessToken, data.data.refreshToken);
    }

    return NextResponse.json(data, { status: backendRes.status });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json(
      {
        success: false,
        statusCode: 503,
        message: `Backend API unavailable: ${err?.message || "Failed to verify 2FA"}`,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
