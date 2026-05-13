import { and, desc, eq, ilike } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { services, users } from "@/db/schema";
import { created, handleError, ok, rateLimitPublic, requireAuth } from "@/lib/http";
import { serviceCreateSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await rateLimitPublic(request);
    const { searchParams } = new URL(request.url);
    const filters = [eq(services.active, true)];
    const q = searchParams.get("q");
    const providerId = searchParams.get("providerId");

    if (q) {
      filters.push(ilike(services.title, `%${q}%`));
    }

    if (providerId) {
      filters.push(eq(services.providerId, providerId));
    }

    const rows = await db
      .select({
        id: services.id,
        providerId: services.providerId,
        providerName: users.name,
        title: services.title,
        description: services.description,
        priceCents: services.priceCents,
        durationMinutes: services.durationMinutes,
        active: services.active,
        createdAt: services.createdAt
      })
      .from(services)
      .innerJoin(users, eq(users.id, services.providerId))
      .where(and(...filters))
      .orderBy(desc(services.createdAt));

    return ok({ services: rows });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const body = serviceCreateSchema.parse(await request.json());
    const providerId = session.role === "admin" && body.providerId ? body.providerId : session.id;

    const [service] = await db
      .insert(services)
      .values({
        providerId,
        title: body.title,
        description: body.description,
        priceCents: body.priceCents,
        durationMinutes: body.durationMinutes
      })
      .returning();

    return created({ service });
  } catch (error) {
    return handleError(error);
  }
}
