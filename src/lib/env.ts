import { z } from "zod";

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  REDIS_URL: z.string().url().optional(),
  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
  SEED_ADMIN_EMAIL: z.string().email().default("admin@example.com"),
  SEED_ADMIN_PASSWORD: z.string().min(8).default("AdminPass123!")
});

let cachedEnv: z.infer<typeof EnvSchema> | undefined;

export function getEnv() {
  if (!cachedEnv) {
    cachedEnv = EnvSchema.parse(process.env);
  }

  return cachedEnv;
}
