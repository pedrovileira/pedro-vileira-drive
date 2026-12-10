import { createHmac, timingSafeEqual } from "crypto";
const secret = () => process.env.DRIVE_SESSION_SECRET || "development-only-change-me";
export function createSession() {
  const payload = `${Date.now() + 12*60*60*1000}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}
export function isSessionValid(token?: string) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || Number(payload) < Date.now()) return false;
  const expected = createHmac("sha256", secret()).update(payload).digest("hex");
  try { return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)); } catch { return false; }
}
