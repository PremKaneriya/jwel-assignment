import { and, count, eq, inArray } from "drizzle-orm";

import { bookings, providerLeaves, services } from "@/db/schema";
import { ApiError } from "@/lib/errors";

export const SLOT_MINUTES = 30;
export const SLOT_CAPACITY = 5;
export const OPEN_HOUR_UTC = 10;
export const CLOSE_HOUR_UTC = 18;

type DbLike = {
  select: typeof import("@/db").db.select;
};

export function slotDate(startsAt: Date) {
  return startsAt.toISOString().slice(0, 10);
}

export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function assertBookableSlot(startsAt: Date) {
  if (Number.isNaN(startsAt.getTime())) {
    throw new ApiError(400, "startsAt must be a valid ISO datetime");
  }

  if (startsAt.getUTCMinutes() % SLOT_MINUTES !== 0 || startsAt.getUTCSeconds() !== 0) {
    throw new ApiError(400, "Bookings must start on a 30-minute slot");
  }

  const hour = startsAt.getUTCHours();

  if (hour < OPEN_HOUR_UTC || hour >= CLOSE_HOUR_UTC) {
    throw new ApiError(400, "Bookings are allowed only between 10:00 AM and 6:00 PM UTC");
  }

  const endsAt = addMinutes(startsAt, SLOT_MINUTES);

  if (slotDate(endsAt) !== slotDate(startsAt) || endsAt.getUTCHours() > CLOSE_HOUR_UTC) {
    throw new ApiError(400, "Booking slot must finish by 6:00 PM UTC");
  }
}

export function firstSlotForDate(dateText: string) {
  return new Date(`${dateText}T${String(OPEN_HOUR_UTC).padStart(2, "0")}:00:00.000Z`);
}

export function lastSlotForDate(dateText: string) {
  return new Date(`${dateText}T${String(CLOSE_HOUR_UTC - 1).padStart(2, "0")}:30:00.000Z`);
}

export function normalizeSearchStart(startsAt: Date) {
  const next = new Date(startsAt);

  if (next.getUTCMinutes() > 30) {
    next.setUTCHours(next.getUTCHours() + 1, 0, 0, 0);
  } else if (next.getUTCMinutes() > 0) {
    next.setUTCMinutes(30, 0, 0);
  }

  if (next.getUTCHours() < OPEN_HOUR_UTC) {
    next.setUTCHours(OPEN_HOUR_UTC, 0, 0, 0);
  }

  if (next.getUTCHours() >= CLOSE_HOUR_UTC) {
    next.setUTCDate(next.getUTCDate() + 1);
    next.setUTCHours(OPEN_HOUR_UTC, 0, 0, 0);
  }

  return next;
}

export async function isProviderOnLeave(dbClient: DbLike, providerId: string, dateText: string) {
  const [leave] = await dbClient
    .select({ id: providerLeaves.id })
    .from(providerLeaves)
    .where(and(eq(providerLeaves.providerId, providerId), eq(providerLeaves.leaveDate, dateText)))
    .limit(1);

  return Boolean(leave);
}

export async function bookingCountForSlot(dbClient: DbLike, serviceId: string, startsAt: Date) {
  const [row] = await dbClient
    .select({ total: count() })
    .from(bookings)
    .where(
      and(
        eq(bookings.serviceId, serviceId),
        eq(bookings.startsAt, startsAt),
        inArray(bookings.status, ["pending", "confirmed"])
      )
    );

  return Number(row?.total ?? 0);
}

export async function findNextAvailableSlot(
  dbClient: DbLike,
  serviceId: string,
  providerId: string,
  requestedStart: Date,
  maxDays = 30
) {
  let cursor = normalizeSearchStart(addMinutes(requestedStart, SLOT_MINUTES));
  const deadline = addMinutes(requestedStart, maxDays * 24 * 60);

  while (cursor <= deadline) {
    if (cursor.getUTCHours() >= CLOSE_HOUR_UTC) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(OPEN_HOUR_UTC, 0, 0, 0);
      continue;
    }

    const dateText = slotDate(cursor);
    const isOnLeave = await isProviderOnLeave(dbClient, providerId, dateText);

    if (!isOnLeave) {
      const total = await bookingCountForSlot(dbClient, serviceId, cursor);

      if (total < SLOT_CAPACITY) {
        return cursor;
      }
    }

    cursor = addMinutes(cursor, SLOT_MINUTES);
  }

  return null;
}

export async function getServiceOrThrow(dbClient: DbLike, serviceId: string) {
  const [service] = await dbClient
    .select()
    .from(services)
    .where(eq(services.id, serviceId))
    .limit(1);

  if (!service || !service.active) {
    throw new ApiError(404, "Service not found");
  }

  return service;
}
