import { db } from "@/db";
import { notifications, type NotificationEvent } from "@/db/schema";
import { getRedis } from "@/lib/redis";

type NotificationPayload = Record<string, unknown>;

export async function publishNotification(
  event: NotificationEvent,
  payload: NotificationPayload,
  userId?: string
) {
  const message = {
    event,
    userId,
    payload,
    createdAt: new Date().toISOString()
  };

  await db.insert(notifications).values({
    event,
    userId,
    payload: message
  });

  const redis = getRedis();

  if (redis) {
    await redis.publish("notifications", JSON.stringify(message));
    return;
  }

  console.log("notification", message);
}
