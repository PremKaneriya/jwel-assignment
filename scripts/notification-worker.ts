import { config } from "dotenv";

config({ path: ".env.local" });
config();

const { createRedisClient } = await import("../src/lib/redis.js");
const subscriber = createRedisClient();

if (!subscriber) {
  console.error("REDIS_URL is not configured");
  process.exit(1);
}

await subscriber.subscribe("notifications");
console.log("Notification worker listening on Redis channel: notifications");

subscriber.on("message", (_channel, message) => {
  const parsed = JSON.parse(message);
  console.log(`[notification] ${parsed.event}`, parsed);
});

process.on("SIGINT", async () => {
  await subscriber.quit();
  process.exit(0);
});
