import express from "express";
import { Redis } from "ioredis";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { connection } from "../src/infrastructure/queue/connection.js";
import { errorHandler } from "../src/shared/errors/error-handler.js";
import { limiter, redisStore } from "../src/shared/middlewares/rate-limit.js";
import { uniq } from "./helpers.js";

const clients: Redis[] = [];
const redisAt = (port = connection.port) => {
  const client = new Redis({ ...connection, port, maxRetriesPerRequest: 1 });
  clients.push(client);
  return client;
};
afterAll(() => clients.forEach((c) => c.disconnect()));

// One API process: an app with one limiter in front of an empty route.
const apiWith = (name: string, client: Redis) =>
  express()
    .get("/", limiter(name, 60_000, 2, { store: redisStore(name, client) }), (_req, res) => res.end())
    .use(errorHandler);

describe("rate limits in Redis (security review L4)", () => {
  it("keeps counting after a restart", async () => {
    const name = uniq();
    const before = apiWith(name, redisAt());
    await request(before).get("/").expect(200);
    await request(before).get("/").expect(200);

    const afterRestart = apiWith(name, redisAt());
    const res = await request(afterRestart).get("/").expect(429);
    expect(res.body.error.code).toBe("RATE_LIMITED");
  });

  it("lets requests through when Redis is down", async () => {
    const api = apiWith(uniq(), redisAt(1)); // nothing listens on port 1
    for (let i = 0; i < 3; i++) await request(api).get("/").expect(200);
  });
});
