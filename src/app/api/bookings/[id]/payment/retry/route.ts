import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";

import { db } from "@/db";
import { bookings } from "@/db/schema";
import { ApiError, handleError, ok, requireAuth } from "@/lib/http";
import { publishNotification } from "@/lib/notifications";
import { paymentRetrySchema } from "@/lib/validators";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: Context) {
  try {
    const session = await requireAuth(request, ["admin", "customer"]);
    const { id } = await context.params;
    const body = paymentRetrySchema.parse(await request.json().catch(() => ({})));
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (session.role !== "admin" && booking.customerId !== session.id) {
      throw new ApiError(403, "Customers can retry payment only for their own bookings");
    }

    if (booking.paymentStatus === "paid") {
      return ok({ booking, message: "Payment is already paid" });
    }

    if (booking.paymentAttempts >= 2 || booking.paymentStatus === "failed") {
      throw new ApiError(409, "Payment already failed after maximum retry attempts");
    }

    const nextAttempts = booking.paymentAttempts + 1;
    const shouldFailPermanently = !body.succeed && nextAttempts >= 2;
    const [updated] = await db
      .update(bookings)
      .set({
        paymentAttempts: nextAttempts,
        paymentStatus: body.succeed ? "paid" : shouldFailPermanently ? "failed" : "pending",
        status: shouldFailPermanently ? "failed" : booking.status,
        updatedAt: new Date()
      })
      .where(eq(bookings.id, id))
      .returning();

    if (shouldFailPermanently) {
      await publishNotification("payment.failed", {
        bookingId: updated.id,
        serviceId: updated.serviceId,
        customerId: updated.customerId,
        attempts: updated.paymentAttempts
      }, updated.customerId);
    }

    return ok({
      booking: updated,
      retryAttemptsRemaining: Math.max(2 - updated.paymentAttempts, 0)
    });
  } catch (error) {
    return handleError(error);
  }
}
