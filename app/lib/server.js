import "server-only";
import Stripe from "stripe";
import { Redis } from "@upstash/redis";
import { createClient } from "redis";
import { randomBytes } from "crypto";
import { PRODUCTS, findFart, findTune } from "./catalog";

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_TCP = process.env.REDIS_URL || process.env.KV_URL; // plain Redis connection string

// DEMO mode: runs with no Stripe and no database. Nobody pays, and the box details
// travel inside the link. It switches off by itself once both are set up.
export const DEMO = !(process.env.STRIPE_SECRET_KEY && ((REDIS_URL && REDIS_TOKEN) || REDIS_TCP));

let _stripe, _redis;
export const stripe = () => (_stripe ||= new Stripe(process.env.STRIPE_SECRET_KEY));
// One small interface over either Upstash (REST) or a plain Redis connection (REDIS_URL).
let _tcp;
async function tcp() {
  if (!_tcp) {
    _tcp = createClient({ url: REDIS_TCP, socket: { connectTimeout: 5000 } });
    _tcp.on("error", (e) => console.error("redis", e.message));
    await _tcp.connect();
  }
  return _tcp;
}
export const redis = () => {
  if (REDIS_URL && REDIS_TOKEN) return (_redis ||= new Redis({ url: REDIS_URL, token: REDIS_TOKEN }));
  return {
    async get(k) { const v = await (await tcp()).get(k); return v ? JSON.parse(v) : null; },
    async set(k, v, o) { return (await tcp()).set(k, JSON.stringify(v), o?.ex ? { EX: o.ex } : undefined); },
    async lpush(k, v) { return (await tcp()).lPush(k, v); },
  };
};

const ABC = "abcdefghijkmnpqrstuvwxyz23456789"; // no look-alike characters
export const newId = (len = 9) => [...randomBytes(len)].map((b) => ABC[b % ABC.length]).join("");

const YEAR = 60 * 60 * 24 * 365;
export const saveBox = (id, box, ttl) => redis().set(`box:${id}`, box, { ex: ttl || YEAR });

const valid = (kind, item) => PRODUCTS[kind] && (kind === "fart" ? findFart(item) : findTune(item));

// Demo links sent before payments went live, which should keep working. Add any others here.
const KEEP_DEMO = new Set(["d-fart-thunder-a-dad1", "d-symphony-jingle-a-dad2", "d-fart-classic-a-efh3"]);

// Demo links look like /b/d-fart-classic-a-x7k2
export const demoId = (kind, item, anon) => `d-${kind}-${item}-${anon ? "a" : "n"}-${newId(4)}`;
function parseDemo(id) {
  const m = /^d-(fart|symphony)-([a-z]+)-([an])-[a-z0-9]+$/.exec(id);
  if (!m || !valid(m[1], m[2])) return null;
  return { kind: m[1], item: m[2], anon: m[3] === "a", paid: true, demo: true };
}

// Returns the box only if it has really been paid for. Confirms with Stripe the first time.
export async function getPaidBox(id) {
  if (!/^[a-z0-9-]{6,48}$/.test(id)) return null;
  if (DEMO || KEEP_DEMO.has(id)) return parseDemo(id);
  const box = await redis().get(`box:${id}`);
  if (!box) return null;
  if (box.paid) return box;
  const s = await stripe().checkout.sessions.retrieve(box.session);
  if (s.payment_status !== "paid") return { ...box, unpaid: true };
  box.paid = true;
  box.paidAt = Date.now();
  await saveBox(id, box);
  return box;
}

export { valid };
