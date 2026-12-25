import { env } from "../../config/env.js";

// The whole URL counts: outside Render's private network Redis usually has a password, and rediss:// means TLS.
const url = new URL(env.REDIS_URL);
export const connection = {
  host: url.hostname,
  port: Number(url.port) || 6379,
  username: decodeURIComponent(url.username) || undefined,
  password: decodeURIComponent(url.password) || undefined,
  db: Number(url.pathname.slice(1)) || 0,
  tls: url.protocol === "rediss:" ? {} : undefined,
};
