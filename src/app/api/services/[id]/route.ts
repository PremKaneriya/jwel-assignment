import { and, eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { services, users } from "@/db/schema";
import { ApiError, handleError, ok, requireAuth, rateLimitPublic } from "@/lib/http";
import { serviceUpdateSchema } from "@/lib/validators";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: Context) {
  try {
    await rateLimitPublic(request);
    const { id } = await context.params;
    const [service] = await db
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
      .where(and(eq(services.id, id), eq(services.active, true)))
      .limit(1);

    if (!service) {
      throw new ApiError(404, "Service not found");
    }

    return ok({ service });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const { id } = await context.params;
    const body = serviceUpdateSchema.parse(await request.json());
    const [service] = await db.select().from(services).where(eq(services.id, id)).limit(1);

    if (!service) {
      throw new ApiError(404, "Service not found");
    }

    if (session.role !== "admin" && service.providerId !== session.id) {
      throw new ApiError(403, "Providers can update only their own services");
    }

    const [updated] = await db
      .update(services)
      .set({
        ...body,
        providerId: session.role === "admin" ? body.providerId ?? service.providerId : service.providerId,
        updatedAt: new Date()
      })
      .where(eq(services.id, id))
      .returning();

    return ok({ service: updated });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const { id } = await context.params;
    const [service] = await db.select().from(services).where(eq(services.id, id)).limit(1);

    if (!service) {
      throw new ApiError(404, "Service not found");
    }

    if (session.role !== "admin" && service.providerId !== session.id) {
      throw new ApiError(403, "Providers can delete only their own services");
    }

    const [updated] = await db
      .update(services)
      .set({ active: false, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();

    return ok({ service: updated });
  } catch (error) {
    return handleError(error);
  }
}
