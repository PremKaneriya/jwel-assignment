import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { providerLeaves } from "@/db/schema";
import { ApiError, handleError, ok, requireAuth } from "@/lib/http";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: NextRequest, context: Context) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const { id } = await context.params;
    const [leave] = await db.select().from(providerLeaves).where(eq(providerLeaves.id, id)).limit(1);

    if (!leave) {
      throw new ApiError(404, "Leave date not found");
    }

    if (session.role !== "admin" && leave.providerId !== session.id) {
      throw new ApiError(403, "Providers can delete only their own leave dates");
    }

    await db.delete(providerLeaves).where(eq(providerLeaves.id, id));
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
