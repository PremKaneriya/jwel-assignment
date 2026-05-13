import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(255),
  password: z.string().min(8).max(100),
  role: z.enum(["provider", "customer"]).default("customer")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const serviceCreateSchema = z.object({
  providerId: z.string().uuid().optional(),
  title: z.string().min(3).max(160),
  description: z.string().min(5).max(4000),
  priceCents: z.number().int().positive(),
  durationMinutes: z.literal(30).default(30)
});

export const serviceUpdateSchema = serviceCreateSchema
  .partial()
  .extend({
    active: z.boolean().optional()
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const leaveCreateSchema = z.object({
  providerId: z.string().uuid().optional(),
  leaveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().max(1000).optional()
});

export const bookingCreateSchema = z.object({
  serviceId: z.string().uuid(),
  startsAt: z.coerce.date(),
  customerId: z.string().uuid().optional()
});

export const paymentRetrySchema = z.object({
  succeed: z.boolean().default(false)
});
