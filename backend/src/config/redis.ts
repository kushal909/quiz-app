// import Redis from "ioredis";
// import dotenv from "dotenv";
// dotenv.config();
// const redis = new Redis(
//   process.env.REDIS_URL
// //   {
// //   host: process.env.REDIS_HOST,
// //   port: process.env.REDIS_PORT,
// //   password: process.env.REDIS_PASSWORD,
// //   tls: {}, // required for Upstash
// // }
// );

// redis.on("connect", () => console.log("Redis connected"));
// redis.on("error", (err) => console.log("Redis error:", err));

// export default redis;


import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// ✅ Validate env variable
const redisUrl: string = process.env.REDIS_URL as string;

if (!redisUrl) {
  throw new Error("❌ REDIS_URL is not defined in .env");
}

// ✅ Create Redis instance
const redis = new Redis(redisUrl);

// ✅ Events
redis.on("connect", () => {
  console.log("✅ Redis connected");
});

redis.on("error", (err: Error) => {
  console.error("❌ Redis error:", err.message);
});

export default redis;