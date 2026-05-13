import { config } from "dotenv";
import { and, eq } from "drizzle-orm";

config({ path: ".env.local" });
config();

const { db } = await import("../src/db/index.js");
const { bookings, providerLeaves, services, users } = await import("../src/db/schema.js");
const { getEnv } = await import("../src/lib/env.js");
const { hashPassword } = await import("../src/lib/auth.js");
const { addMinutes } = await import("../src/lib/availability.js");
const { calculateBookingPrice } = await import("../src/lib/pricing.js");

const env = getEnv();
const demoPassword = "Password123!";

async function upsertUser(input: {
  name: string;
  email: string;
  password: string;
  role: "admin" | "provider" | "customer";
}) {
  const email = input.email.toLowerCase();
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (existing) {
    return existing;
  }

  const [user] = await db
    .insert(users)
    .values({
      name: input.name,
      email,
      passwordHash: await hashPassword(input.password),
      role: input.role
    })
    .returning();

  return user;
}

async function upsertService(input: {
  providerId: string;
  title: string;
  description: string;
  priceCents: number;
}) {
  const [existing] = await db
    .select()
    .from(services)
    .where(and(eq(services.providerId, input.providerId), eq(services.title, input.title)))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(services)
      .set({
        description: input.description,
        priceCents: input.priceCents,
        durationMinutes: 30,
        active: true,
        updatedAt: new Date()
      })
      .where(eq(services.id, existing.id))
      .returning();

    return updated;
  }

  const [service] = await db
    .insert(services)
    .values({
      providerId: input.providerId,
      title: input.title,
      description: input.description,
      priceCents: input.priceCents,
      durationMinutes: 30
    })
    .returning();

  return service;
}

async function upsertLeave(input: { providerId: string; leaveDate: string; reason: string }) {
  const [leave] = await db
    .insert(providerLeaves)
    .values(input)
    .onConflictDoUpdate({
      target: [providerLeaves.providerId, providerLeaves.leaveDate],
      set: { reason: input.reason }
    })
    .returning();

  return leave;
}

function dateAt(daysFromNow: number, hour: number, minute = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  date.setUTCHours(hour, minute, 0, 0);
  return date;
}

function dateOnly(daysFromNow: number) {
  return dateAt(daysFromNow, 10).toISOString().slice(0, 10);
}

async function upsertBooking(input: {
  service: typeof services.$inferSelect;
  customerId: string;
  startsAt: Date;
  paymentStatus?: "pending" | "paid" | "failed";
  paymentAttempts?: number;
}) {
  const [existing] = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.serviceId, input.service.id),
        eq(bookings.customerId, input.customerId),
        eq(bookings.startsAt, input.startsAt)
      )
    )
    .limit(1);

  if (existing) {
    return existing;
  }

  const price = calculateBookingPrice(input.service.priceCents, input.startsAt);
  const [booking] = await db
    .insert(bookings)
    .values({
      serviceId: input.service.id,
      providerId: input.service.providerId,
      customerId: input.customerId,
      startsAt: input.startsAt,
      endsAt: addMinutes(input.startsAt, 30),
      status: input.paymentStatus === "failed" ? "failed" : "confirmed",
      paymentStatus: input.paymentStatus ?? "pending",
      paymentAttempts: input.paymentAttempts ?? 0,
      ...price
    })
    .returning();

  return booking;
}

const admin = await upsertUser({
  name: "Platform Admin",
  email: env.SEED_ADMIN_EMAIL,
  password: env.SEED_ADMIN_PASSWORD,
  role: "admin"
});

const urbanFix = await upsertUser({
  name: "UrbanFix Pro",
  email: "provider.urbanfix@example.com",
  password: demoPassword,
  role: "provider"
});

const glowHaus = await upsertUser({
  name: "GlowHaus",
  email: "provider.glowhaus@example.com",
  password: demoPassword,
  role: "provider"
});

const quickServe = await upsertUser({
  name: "QuickServe",
  email: "provider.quickserve@example.com",
  password: demoPassword,
  role: "provider"
});

const riya = await upsertUser({
  name: "Riya Mehta",
  email: "riya@example.com",
  password: demoPassword,
  role: "customer"
});

const arjun = await upsertUser({
  name: "Arjun Patel",
  email: "arjun@example.com",
  password: demoPassword,
  role: "customer"
});

const nisha = await upsertUser({
  name: "Nisha Rao",
  email: "nisha@example.com",
  password: demoPassword,
  role: "customer"
});

const acCleaning = await upsertService({
  providerId: urbanFix.id,
  title: "AC Deep Cleaning",
  description: "Indoor and outdoor AC cleaning with coil wash and filter sanitation.",
  priceCents: 149900
});

const homeSalon = await upsertService({
  providerId: glowHaus.id,
  title: "Home Salon Premium",
  description: "At-home grooming and salon package handled by verified professionals.",
  priceCents: 219900
});

const applianceRepair = await upsertService({
  providerId: quickServe.id,
  title: "Appliance Repair",
  description: "Diagnosis and repair visit for common home appliances.",
  priceCents: 89900
});

const moveOutCleaning = await upsertService({
  providerId: urbanFix.id,
  title: "Move-out Cleaning",
  description: "Detailed empty-home cleaning for tenants, owners, and property managers.",
  priceCents: 399900
});

await Promise.all([
  upsertLeave({ providerId: glowHaus.id, leaveDate: dateOnly(7), reason: "Staff training" }),
  upsertLeave({ providerId: quickServe.id, leaveDate: dateOnly(9), reason: "Regional holiday" }),
  upsertLeave({ providerId: urbanFix.id, leaveDate: dateOnly(14), reason: "Inventory audit" })
]);

await Promise.all([
  upsertBooking({ service: acCleaning, customerId: riya.id, startsAt: dateAt(2, 10, 0), paymentStatus: "paid", paymentAttempts: 1 }),
  upsertBooking({ service: acCleaning, customerId: arjun.id, startsAt: dateAt(2, 10, 0), paymentStatus: "pending" }),
  upsertBooking({ service: acCleaning, customerId: nisha.id, startsAt: dateAt(2, 10, 30), paymentStatus: "pending" }),
  upsertBooking({ service: homeSalon, customerId: arjun.id, startsAt: dateAt(3, 12, 0), paymentStatus: "pending" }),
  upsertBooking({ service: applianceRepair, customerId: nisha.id, startsAt: dateAt(4, 16, 30), paymentStatus: "failed", paymentAttempts: 2 }),
  upsertBooking({ service: moveOutCleaning, customerId: riya.id, startsAt: dateAt(10, 11, 30), paymentStatus: "paid", paymentAttempts: 1 })
]);

console.log("Seed complete");
console.table([
  { role: "admin", email: admin.email, password: env.SEED_ADMIN_PASSWORD },
  { role: "provider", email: urbanFix.email, password: demoPassword },
  { role: "provider", email: glowHaus.email, password: demoPassword },
  { role: "provider", email: quickServe.email, password: demoPassword },
  { role: "customer", email: riya.email, password: demoPassword },
  { role: "customer", email: arjun.email, password: demoPassword },
  { role: "customer", email: nisha.email, password: demoPassword }
]);
process.exit(0);
