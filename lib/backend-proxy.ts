import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/session";

const BACKEND_BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8080/api/v1";

export async function proxyToBackend(
  request: NextRequest,
  endpointPath: string,
  options: {
    method?: string;
    body?: unknown;
  } = {}
) {
  try {
    const sessionToken = await getAuthSession();
    const requestAuthHeader = request.headers.get("authorization");
    const authHeader = requestAuthHeader || (sessionToken ? `Bearer ${sessionToken}` : undefined);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (authHeader) {
      headers["Authorization"] = authHeader;
    }

    const url = `${BACKEND_BASE_URL}${endpointPath}`;

    const backendRes = await fetch(url, {
      method: options.method || request.method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const data = await backendRes.json();
    return NextResponse.json(data, { status: backendRes.status });
  } catch (error: unknown) {
    const err = error as Error;
    console.error(`Backend Proxy Error [${options.method || request.method} ${endpointPath}]:`, err?.message);
    return NextResponse.json(
      {
        success: false,
        statusCode: 503,
        message: `Backend API unavailable: ${err?.message || "Failed to connect to Spring Boot server"}`,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
