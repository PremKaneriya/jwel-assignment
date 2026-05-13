import { ZodError } from "zod";
import { NextRequest, NextResponse } from "next/server";

import type { SessionUser } from "@/lib/auth";
import { getSessionUser } from "@/lib/auth";
import type { UserRole } from "@/db/schema";
import { applyRateLimit } from "@/lib/rate-limit";
import { ApiError } from "@/lib/errors";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function created<T>(data: T) {
  return ok(data, 201);
}

export function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, details: error.details },
      { status: error.status }
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", details: error.flatten() },
      { status: 400 }
    );
  }

  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export async function requireAuth(
  request: NextRequest,
  roles?: UserRole[]
): Promise<SessionUser> {
  const user = await getSessionUser(request);
  await applyRateLimit(request, user?.id);

  if (!user) {
    throw new ApiError(401, "Authentication required");
  }

  if (roles?.length && !roles.includes(user.role)) {
    throw new ApiError(403, "You do not have permission to access this resource");
  }

  return user;
}

export async function rateLimitPublic(request: NextRequest) {
  await applyRateLimit(request);
}

export { ApiError };
