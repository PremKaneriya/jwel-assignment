import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";

import * as schema from "@/db/schema";

neonConfig.webSocketConstructor = ws;

const fallbackBuildUrl = "postgresql://user:password@localhost:5432/smart_service";
const connectionString = process.env.DATABASE_URL ?? fallbackBuildUrl;

const globalForDb = globalThis as unknown as {
  neonPool?: Pool;
};

export const pool =
  globalForDb.neonPool ??
  new Pool({
    connectionString
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.neonPool = pool;
}

export const db = drizzle(pool, { schema });
