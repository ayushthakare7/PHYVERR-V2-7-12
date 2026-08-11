import { createClient } from "redis";
import 'dotenv/config';

const redis = createClient({
    url: process.env.REDIS_URL,
    password: process.env.UPSTASH_REDIS_REST_TOKEN,
});

redis.on("error", (err) => {
    console.error("Redis Error:", err);
});

await redis.connect();

console.log("Redis config Connected Successfully.");

export default redis;