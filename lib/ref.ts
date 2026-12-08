import { randomInt, createHash } from "crypto";

// Tanpa huruf mengelirukan (0/O, 1/I/L)
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeRef(prefix: string, len = 4): string {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix.toUpperCase()}-${s}`;
}

export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  const salt = process.env.IP_SALT || "";
  return createHash("sha256").update(salt + ip).digest("hex").slice(0, 32);
}
