import { ok } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  return ok({
    status: "ok",
    service: "smart-service-aggregator-api",
    timestamp: new Date().toISOString()
  });
}
