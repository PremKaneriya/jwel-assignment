import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, signAccessToken } from "@/lib/auth";
import { ApiError, created, handleError, rateLimitPublic } from "@/lib/http";
import { registerSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await rateLimitPublic(request);
    const body = registerSchema.parse(await request.json());
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, body.email)).limit(1);

    if (existing) {
      throw new ApiError(409, "Email is already registered");
    }

    const [user] = await db
      .insert(users)
      .values({
        name: body.name,
        email: body.email.toLowerCase(),
        passwordHash: await hashPassword(body.password),
        role: body.role
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role
      });

    const token = await signAccessToken(user);
    const response = created({ user, token });
    response.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60
    });

    return response;
  } catch (error) {
    return handleError(error);
  }
}
