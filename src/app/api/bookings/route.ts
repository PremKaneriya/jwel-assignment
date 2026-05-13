import { and, desc, eq, gte, lt } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { bookings, services, users } from "@/db/schema";
import {
  addMinutes,
  assertBookableSlot,
  bookingCountForSlot,
  findNextAvailableSlot,
  getServiceOrThrow,
  isProviderOnLeave,
  SLOT_CAPACITY,
  slotDate
} from "@/lib/availability";
import { calculateBookingPrice } from "@/lib/pricing";
import { ApiError, created, handleError, ok, requireAuth } from "@/lib/http";
import { publishNotification } from "@/lib/notifications";
import { bookingCreateSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const filters = [];

    if (session.role === "customer") {
      filters.push(eq(bookings.customerId, session.id));
    }

    if (session.role === "provider") {
      filters.push(eq(bookings.providerId, session.id));
    }

    if (from) {
      filters.push(gte(bookings.startsAt, new Date(from)));
    }

    if (to) {
      filters.push(lt(bookings.startsAt, new Date(to)));
    }

    const rows = await db
      .select({
        id: bookings.id,
        serviceId: bookings.serviceId,
        serviceTitle: services.title,
        providerId: bookings.providerId,
        customerId: bookings.customerId,
        customerName: users.name,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        status: bookings.status,
        paymentStatus: bookings.paymentStatus,
        paymentAttempts: bookings.paymentAttempts,
        basePriceCents: bookings.basePriceCents,
        surchargeCents: bookings.surchargeCents,
        discountCents: bookings.discountCents,
        finalPriceCents: bookings.finalPriceCents,
        createdAt: bookings.createdAt
      })
      .from(bookings)
      .innerJoin(services, eq(services.id, bookings.serviceId))
      .innerJoin(users, eq(users.id, bookings.customerId))
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(bookings.createdAt));

    return ok({ bookings: rows });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth(request, ["admin", "customer"]);
    const body = bookingCreateSchema.parse(await request.json());
    assertBookableSlot(body.startsAt);

    const booking = await db.transaction(async (tx) => {
      const service = await getServiceOrThrow(tx, body.serviceId);
      const customerId = session.role === "admin" && body.customerId ? body.customerId : session.id;
      const dateText = slotDate(body.startsAt);
      const onLeave = await isProviderOnLeave(tx, service.providerId, dateText);

      if (onLeave) {
        throw new ApiError(409, "Provider is on leave for this date");
      }

      const booked = await bookingCountForSlot(tx, service.id, body.startsAt);

      if (booked >= SLOT_CAPACITY) {
        const nextAvailableSlot = await findNextAvailableSlot(tx, service.id, service.providerId, body.startsAt);
        throw new ApiError(409, "Requested slot is full", {
          nextAvailableSlot: nextAvailableSlot?.toISOString() ?? null
        });
      }

      const price = calculateBookingPrice(service.priceCents, body.startsAt);
      const [createdBooking] = await tx
        .insert(bookings)
        .values({
          serviceId: service.id,
          providerId: service.providerId,
          customerId,
          startsAt: body.startsAt,
          endsAt: addMinutes(body.startsAt, service.durationMinutes),
          status: "confirmed",
          paymentStatus: "pending",
          ...price
        })
        .returning();

      return createdBooking;
    });

    await publishNotification("booking.created", {
      bookingId: booking.id,
      serviceId: booking.serviceId,
      customerId: booking.customerId,
      startsAt: booking.startsAt.toISOString()
    }, booking.customerId);

    return created({ booking });
  } catch (error) {
    return handleError(error);
  }
}
