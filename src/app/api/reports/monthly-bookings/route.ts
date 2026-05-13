import { and, eq, gte, lt } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { bookings, services, users } from "@/db/schema";
import { toCsv } from "@/lib/csv";
import { ApiError, handleError, requireAuth } from "@/lib/http";

export const runtime = "nodejs";

function monthRange(month: string) {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new ApiError(400, "month query must be in YYYY-MM format");
  }

  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);

  return { start, end };
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request, ["admin", "provider"]);
    const month = new URL(request.url).searchParams.get("month");

    if (!month) {
      throw new ApiError(400, "month query is required");
    }

    const { start, end } = monthRange(month);
    const filters = [gte(bookings.startsAt, start), lt(bookings.startsAt, end)];

    if (session.role === "provider") {
      filters.push(eq(bookings.providerId, session.id));
    }

    const rows = await db
      .select({
        bookingId: bookings.id,
        startsAt: bookings.startsAt,
        serviceTitle: services.title,
        customerName: users.name,
        status: bookings.status,
        paymentStatus: bookings.paymentStatus,
        basePriceCents: bookings.basePriceCents,
        surchargeCents: bookings.surchargeCents,
        discountCents: bookings.discountCents,
        finalPriceCents: bookings.finalPriceCents,
        createdAt: bookings.createdAt
      })
      .from(bookings)
      .innerJoin(services, eq(services.id, bookings.serviceId))
      .innerJoin(users, eq(users.id, bookings.customerId))
      .where(and(...filters));

    const csv = toCsv(rows);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="booking-summary-${month}.csv"`
      }
    });
  } catch (error) {
    return handleError(error);
  }
}
