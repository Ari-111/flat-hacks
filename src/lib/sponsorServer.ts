// Server-only helpers for the sponsor payment flow. Do not import from client components.
import { isWalletAddress } from "@/lib/payments";
import { event } from "@/lib/site";

// Public values, so they live in the code. The Resend API key is secret and only ever comes from the environment.
const RECEIVING_ADDRESS = "0xB6823537062dB25c8edb147BfcA2c4df48281934"; // USDC on Base
const SENDER = "Flat Hack 605 <sponsors@flathack.space>";

export function sponsorConfig() {
  const wallet = process.env.SPONSOR_WALLET_ADDRESS?.trim() || RECEIVING_ADDRESS;
  if (!isWalletAddress(wallet)) return null;
  const resendKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.SPONSOR_FROM_EMAIL?.trim() || SENDER;
  return { wallet, resendKey, from, emailReady: Boolean(resendKey), inbox: event.contactEmail, rpcUrl: process.env.BASE_RPC_URL || "https://mainnet.base.org" };
}

// Best-effort limit. It is held in memory, so each server instance counts separately.
const attempts = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 20;

export function rateLimited(key: string, now = Date.now()): boolean {
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  if (attempts.size > 5000) attempts.clear();
  attempts.set(key, recent);
  return recent.length > MAX_ATTEMPTS;
}

export function reply(status: number, message: string, extra: Record<string, unknown> = {}) {
  return Response.json({ message, ...extra }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function readRequest(request: Request): Promise<{ body: Record<string, unknown> } | { error: Response }> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  let sameOrigin = false;
  try {
    sameOrigin = Boolean(origin && host && new URL(origin).host === host);
  } catch {}
  if (!sameOrigin) return { error: reply(403, "Request blocked.") };
  if (!request.headers.get("content-type")?.startsWith("application/json")) return { error: reply(415, "Request blocked.") };

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return { error: reply(429, "Too many attempts. Wait a few minutes and try again.") };

  const text = await request.text();
  if (text.length > 8000) return { error: reply(413, "That submission is too long.") };
  try {
    const body: unknown = JSON.parse(text);
    if (body && typeof body === "object" && !Array.isArray(body)) return { body: body as Record<string, unknown> };
  } catch {}
  return { error: reply(400, "We couldn't read that submission.") };
}

export async function sendEmail({ apiKey, idempotencyKey, from, to, replyTo, subject, text }: {
  apiKey: string;
  idempotencyKey: string;
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}): Promise<"sent" | "duplicate" | "failed"> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok) return "sent";
    const error = (await response.json().catch(() => ({}))) as { name?: string };
    if (response.status === 409 && error.name === "invalid_idempotent_request") return "duplicate";
    console.error("Resend rejected an email", response.status, error.name);
  } catch (error) {
    console.error("Resend request failed", error instanceof Error ? error.message : error);
  }
  return "failed";
}
