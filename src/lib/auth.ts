import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import type { NextRequest } from "next/server";

import type { UserRole } from "@/db/schema";
import { getEnv } from "@/lib/env";

export type SessionUser = {
  id: string;
  email: string;
  role: UserRole;
};

function jwtSecret() {
  return new TextEncoder().encode(getEnv().JWT_SECRET);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signAccessToken(user: SessionUser) {
  return new SignJWT({
    email: user.email,
    role: user.role
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(jwtSecret());
}

export async function getSessionUser(request: NextRequest): Promise<SessionUser | null> {
  const bearer = request.headers.get("authorization");
  const token =
    bearer?.startsWith("Bearer ") ? bearer.slice("Bearer ".length) : request.cookies.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, jwtSecret());

    if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role as UserRole
    };
  } catch {
    return null;
  }
}
