import express from "express";
import "dotenv/config";
import cors from "cors";
import session from "express-session";
import { createClient } from "redis";
import { RedisStore } from "connect-redis";

import chatRoutes from "./routes/chatRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import outfitRoutes from "./routes/outfitRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on("error", (error) => {
  console.error("REDIS ERROR:", error);
});

try {
  await redisClient.connect();

  console.log("Redis connected successfully!");

  const response = await redisClient.ping();
  console.log("Redis PING:", response);
} catch (error) {
  console.error("Redis connection failed:", error);
  process.exit(1);
}

const redisStore = new RedisStore({
  client: redisClient,
  prefix: "closet:",
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));

app.use(
  session({
    name: "closet.sid",

    store: redisStore,

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: false, // Local HTTP development only
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/outfits", outfitRoutes);

app.get("/", (req, res) => {
  res.send("Portfolio API is running!");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
