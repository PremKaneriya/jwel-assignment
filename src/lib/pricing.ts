export type PriceBreakdown = {
  basePriceCents: number;
  surchargeCents: number;
  discountCents: number;
  finalPriceCents: number;
};

export function calculateBookingPrice(basePriceCents: number, startsAt: Date, now = new Date()): PriceBreakdown {
  const day = startsAt.getUTCDay();
  const isWeekend = day === 0 || day === 6;
  const advanceMs = startsAt.getTime() - now.getTime();
  const isAdvanceBooking = advanceMs >= 7 * 24 * 60 * 60 * 1000;
  const surchargeCents = isWeekend ? Math.round(basePriceCents * 0.15) : 0;
  const discountCents = isAdvanceBooking ? Math.round(basePriceCents * 0.1) : 0;
  const finalPriceCents = Math.max(basePriceCents + surchargeCents - discountCents, 0);

  return {
    basePriceCents,
    surchargeCents,
    discountCents,
    finalPriceCents
  };
}
