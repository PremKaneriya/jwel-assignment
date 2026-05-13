CREATE TYPE "user_role" AS ENUM ('admin', 'provider', 'customer');
CREATE TYPE "booking_status" AS ENUM ('pending', 'confirmed', 'cancelled', 'failed');
CREATE TYPE "payment_status" AS ENUM ('pending', 'paid', 'failed');
CREATE TYPE "notification_event" AS ENUM ('booking.created', 'booking.cancelled', 'payment.failed');

CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(120) NOT NULL,
  "email" varchar(255) NOT NULL,
  "password_hash" text NOT NULL,
  "role" "user_role" DEFAULT 'customer' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_unique" ON "users" ("email");

CREATE TABLE IF NOT EXISTS "services" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "provider_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "title" varchar(160) NOT NULL,
  "description" text NOT NULL,
  "price_cents" integer NOT NULL,
  "duration_minutes" integer DEFAULT 30 NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "services_provider_idx" ON "services" ("provider_id");
CREATE INDEX IF NOT EXISTS "services_active_idx" ON "services" ("active");

CREATE TABLE IF NOT EXISTS "provider_leaves" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "provider_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "leave_date" date NOT NULL,
  "reason" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "provider_leaves_provider_date_unique" ON "provider_leaves" ("provider_id", "leave_date");
CREATE INDEX IF NOT EXISTS "provider_leaves_provider_idx" ON "provider_leaves" ("provider_id");

CREATE TABLE IF NOT EXISTS "bookings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "service_id" uuid NOT NULL REFERENCES "services"("id") ON DELETE restrict,
  "provider_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE restrict,
  "customer_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE restrict,
  "starts_at" timestamptz NOT NULL,
  "ends_at" timestamptz NOT NULL,
  "status" "booking_status" DEFAULT 'confirmed' NOT NULL,
  "payment_status" "payment_status" DEFAULT 'pending' NOT NULL,
  "payment_attempts" integer DEFAULT 0 NOT NULL,
  "base_price_cents" integer NOT NULL,
  "surcharge_cents" integer DEFAULT 0 NOT NULL,
  "discount_cents" integer DEFAULT 0 NOT NULL,
  "final_price_cents" integer NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "bookings_service_slot_idx" ON "bookings" ("service_id", "starts_at");
CREATE INDEX IF NOT EXISTS "bookings_customer_idx" ON "bookings" ("customer_id");
CREATE INDEX IF NOT EXISTS "bookings_provider_idx" ON "bookings" ("provider_id");
CREATE INDEX IF NOT EXISTS "bookings_status_idx" ON "bookings" ("status");

CREATE TABLE IF NOT EXISTS "notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "event" "notification_event" NOT NULL,
  "payload" jsonb NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "notifications_user_idx" ON "notifications" ("user_id");
CREATE INDEX IF NOT EXISTS "notifications_event_idx" ON "notifications" ("event");
