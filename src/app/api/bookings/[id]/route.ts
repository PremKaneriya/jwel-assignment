import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { bookings } from "@/db/schema";
import { ApiError, handleError, ok, requireAuth } from "@/lib/http";
import { publishNotification } from "@/lib/notifications";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: Context) {
  try {
    const session = await requireAuth(request);
    const { id } = await context.params;
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (
      session.role !== "admin" &&
      booking.customerId !== session.id &&
      booking.providerId !== session.id
    ) {
      throw new ApiError(403, "You can view only bookings connected to your account");
    }

    return ok({ booking });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  try {
    const session = await requireAuth(request);
    const { id } = await context.params;
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (
      session.role !== "admin" &&
      booking.customerId !== session.id &&
      booking.providerId !== session.id
    ) {
      throw new ApiError(403, "You can cancel only bookings connected to your account");
    }

    const [updated] = await db
      .update(bookings)
      .set({
        status: "cancelled",
        updatedAt: new Date()
      })
      .where(eq(bookings.id, id))
      .returning();

    await publishNotification("booking.cancelled", {
      bookingId: updated.id,
      serviceId: updated.serviceId,
      customerId: updated.customerId,
      startsAt: updated.startsAt.toISOString()
    }, updated.customerId);

    return ok({ booking: updated });
  } catch (error) {
    return handleError(error);
  }
}
