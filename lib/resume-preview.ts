import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";

function signature(owner: string, bytes: Uint8Array, expires: number): Buffer {
  const secret = process.env.RESUME_PREVIEW_SECRET || process.env.OPENAI_API_KEY || process.env.OPEN_AI_KEY;
  if (!secret) throw new Error("Missing preview signing key");
  const signingKey = hkdfSync("sha256", secret, "", "jobhunt/resume-preview/v1", 32);
  return createHmac("sha256", Buffer.from(signingKey)).update("jobhunt:resume:v1:" + owner + ":" + expires + ":")
    .update(bytes).digest();
}

export function signPreview(owner: string, bytes: Uint8Array): string {
  const expires = Date.now() + 30 * 60_000;
  return expires + "." + signature(owner, bytes, expires).toString("base64url");
}

export function validPreview(owner: string, bytes: Uint8Array, token: string): boolean {
  if (!/^\d{13}\.[\w-]{43}$/.test(token)) return false;
  const [expires, mac] = token.split(".");
  return Number(expires) > Date.now() &&
    timingSafeEqual(signature(owner, bytes, Number(expires)), Buffer.from(mac, "base64url"));
}
