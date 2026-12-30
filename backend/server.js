import express from "express";
import { MongoClient } from "mongodb";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";

if (process.env.NODE_ENV === "production" && !process.env.MONGODB_URI) {
  throw new Error("Falta MONGODB_URI en el entorno del backend");
}
const db = new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/smart_tsx",
  { serverSelectionTimeoutMS: 2500 },
);
const app = express();
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 0));
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
const contact = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    message: z.string().trim().min(10).max(2000),
  })
  .strict();

app.get("/api/health", async (_, res) => {
  try {
    await db.db().command({ ping: 1 });
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});
app.post(
  "/api/contact",
  rateLimit({ windowMs: 60000, limit: 8 }),
  async (req, res) => {
    const result = contact.safeParse(req.body);
    if (!result.success) return res.status(400).json({ ok: false });
    try {
      await db
        .db()
        .collection("contacts")
        .insertOne({ ...result.data, createdAt: new Date() });
      res.status(201).json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  },
);
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 4000);
const server = app.listen(port, host, () => console.log(`API en ${host}:${port}`));
process.once("SIGTERM", () => {
  server.close(() => db.close());
});
