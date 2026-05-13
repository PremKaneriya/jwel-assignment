import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { services } from "@/db/schema";
import {
  addMinutes,
  bookingCountForSlot,
  firstSlotForDate,
  isProviderOnLeave,
  lastSlotForDate,
  SLOT_CAPACITY
} from "@/lib/availability";
import { ApiError, handleError, ok, rateLimitPublic } from "@/lib/http";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: Context) {
  try {
    await rateLimitPublic(request);
    const { id } = await context.params;
    const date = new URL(request.url).searchParams.get("date");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new ApiError(400, "date query must be in YYYY-MM-DD format");
    }

    const [service] = await db.select().from(services).where(eq(services.id, id)).limit(1);

    if (!service || !service.active) {
      throw new ApiError(404, "Service not found");
    }

    const onLeave = await isProviderOnLeave(db, service.providerId, date);
    const slots = [];

    for (let cursor = firstSlotForDate(date); cursor <= lastSlotForDate(date); cursor = addMinutes(cursor, 30)) {
      const booked = onLeave ? SLOT_CAPACITY : await bookingCountForSlot(db, service.id, cursor);
      slots.push({
        startsAt: cursor.toISOString(),
        remainingCapacity: Math.max(SLOT_CAPACITY - booked, 0),
        available: !onLeave && booked < SLOT_CAPACITY
      });
    }

    return ok({ serviceId: service.id, date, providerOnLeave: onLeave, slots });
  } catch (error) {
    return handleError(error);
  }
}
