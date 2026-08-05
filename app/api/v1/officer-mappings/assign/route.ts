import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backend-proxy";

export async function POST(request: NextRequest) {
  const body = await request.json();
  return proxyToBackend(request, "/officer-mappings/assign", { method: "POST", body });
}
