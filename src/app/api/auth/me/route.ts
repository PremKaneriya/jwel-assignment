import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { ApiError, handleError, ok, requireAuth } from "@/lib/http";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request);
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt
      })
      .from(users)
      .where(eq(users.id, session.id))
      .limit(1);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return ok({ user });
  } catch (error) {
    return handleError(error);
  }
}
