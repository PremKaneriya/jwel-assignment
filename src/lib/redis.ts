import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redisClient?: Redis;
};

export function createRedisClient() {
  const url = process.env.REDIS_URL;

  if (!url) {
    return null;
  }

  return new Redis(url, {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      return Math.min(times * 50, 1000);
    }
  });
}

export function getRedis() {
  if (!process.env.REDIS_URL) {
    return null;
  }

  if (!globalForRedis.redisClient) {
    globalForRedis.redisClient = createRedisClient() ?? undefined;
  }

  return globalForRedis.redisClient ?? null;
}
