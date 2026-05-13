import { and, desc, eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { providerLeaves } from "@/db/schema";
import { created, handleError, ok, requireAuth } from "@/lib/http";
import { leaveCreateSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const { searchParams } = new URL(request.url);
    const requestedProviderId = searchParams.get("providerId");
    const providerId = session.role === "admin" ? requestedProviderId : session.id;
    const filters = providerId ? [eq(providerLeaves.providerId, providerId)] : [];

    const rows = await db
      .select()
      .from(providerLeaves)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(providerLeaves.leaveDate));

    return ok({ leaves: rows });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const body = leaveCreateSchema.parse(await request.json());
    const providerId = session.role === "admin" && body.providerId ? body.providerId : session.id;
    const [leave] = await db
      .insert(providerLeaves)
      .values({
        providerId,
        leaveDate: body.leaveDate,
        reason: body.reason
      })
      .onConflictDoUpdate({
        target: [providerLeaves.providerId, providerLeaves.leaveDate],
        set: { reason: body.reason }
      })
      .returning();

    return created({ leave });
  } catch (error) {
    return handleError(error);
  }
}
