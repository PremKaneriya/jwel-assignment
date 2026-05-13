import { ok } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  return ok({
    openapi: "3.1.0",
    info: {
      title: "Smart Service Aggregator API",
      version: "1.0.0"
    },
    security: [{ bearerAuth: [] }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    },
    paths: {
      "/api/auth/register": { post: { summary: "Register customer or provider" } },
      "/api/auth/login": { post: { summary: "Login and receive JWT" } },
      "/api/auth/me": { get: { summary: "Current authenticated user" } },
      "/api/services": {
        get: { summary: "List active services" },
        post: { summary: "Create service as provider or admin" }
      },
      "/api/services/{id}": {
        get: { summary: "Get service" },
        patch: { summary: "Update owned service or any service as admin" },
        delete: { summary: "Soft delete service" }
      },
      "/api/services/{id}/availability": {
        get: { summary: "Show 30-minute slots and remaining capacity for a date" }
      },
      "/api/provider/leaves": {
        get: { summary: "List provider leave dates" },
        post: { summary: "Create or update provider leave date" }
      },
      "/api/provider/leaves/{id}": { delete: { summary: "Delete leave date" } },
      "/api/bookings": {
        get: { summary: "List role-scoped bookings" },
        post: { summary: "Create booking with capacity, leave, and pricing rules" }
      },
      "/api/bookings/{id}": {
        get: { summary: "Get role-scoped booking" },
        delete: { summary: "Cancel booking and publish notification" }
      },
      "/api/bookings/{id}/payment/retry": {
        post: { summary: "Retry payment, max two attempts before failure notification" }
      },
      "/api/reports/monthly-bookings": {
        get: { summary: "Export monthly booking summary as CSV" }
      }
    }
  });
}
