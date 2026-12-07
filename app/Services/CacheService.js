import Redis from "ioredis";

const redis = new Redis({
    host: process.env.REDIS_HOST || "localhost",
    port: Number(process.env.REDIS_PORT) || 6379,
    lazyConnect: true
});

redis.on("error", (err) => {
    console.error("[CacheService] Redis error:", err.message);
});

export default class CacheService {
    static async get(key) {
        try {
            const value = await redis.get(key);
            if (value === null) return null;
            return JSON.parse(value);
        } catch {
            return null;
        }
    }

    static async set(key, value, ttlSeconds = 60) {
        try {
            await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
        } catch {
            // silent
        }
    }

    static async del(key) {
        try {
            await redis.del(key);
        } catch {
            // silent
        }
    }

    static async delPattern(pattern) {
        try {
            const keys = await redis.keys(pattern);
            if (keys.length > 0) {
                await redis.del(...keys);
            }
        } catch {
            // silent
        }
    }
}
