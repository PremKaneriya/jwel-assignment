import type { NextRequest } from "next/server";

import { ApiError } from "@/lib/errors";
import { getRedis } from "@/lib/redis";

function requestIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function applyRateLimit(request: NextRequest, userId?: string) {
  const redis = getRedis();

  if (!redis) {
    return;
  }

  const windowSeconds = Number(process.env.RATE_LIMIT_WINDOW_SECONDS ?? 60);
  const maxRequests = Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100);
  const identity = userId ? `user:${userId}` : `ip:${requestIp(request)}`;
  const bucket = Math.floor(Date.now() / 1000 / windowSeconds);
  const key = `rate:${identity}:${bucket}`;

  try {
    const count = await redis.incr(key);

    if (count === 1) {
      await redis.expire(key, windowSeconds + 5);
    }

    if (count > maxRequests) {
      throw new ApiError(429, "Rate limit exceeded");
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    console.warn("Redis rate limiter unavailable; allowing request", error);
  }
}
