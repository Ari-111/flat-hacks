// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as enquire } from "@/app/api/sponsor/enquiry/route";
import { POST as submit } from "@/app/api/sponsor/details/route";
import { extractTransactionHash } from "@/components/sections/SponsorPayment";
import { checkUsdcPayment, USDC_BASE_CONTRACT } from "@/lib/payments";

// Test-only placeholder values. None of these are real.
const wallet = `0x${"1".repeat(40)}`;
const otherWallet = `0x${"2".repeat(40)}`;
const txHash = `0x${"a".repeat(64)}`;
const topic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const pad = (address: string) => `0x${address.slice(2).padStart(64, "0")}`;

type Chain = { token?: string; to?: string; usdc?: number; status?: string; confirmations?: number; ageSeconds?: number; missing?: boolean };

function mockServices(chain: Chain = {}, resend: (to: string) => Response = () => Response.json({ id: "email" })) {
  const emails: { key: string; body: { to: string[]; text: string; subject: string } }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string);
    if (url === "https://api.resend.com/emails") {
      emails.push({ key: (init.headers as Record<string, string>)["Idempotency-Key"], body });
      return resend(body.to[0]);
    }
    const receipt = chain.missing ? null : {
      status: chain.status ?? "0x1",
      blockNumber: "0x64",
      logs: [{ address: chain.token ?? USDC_BASE_CONTRACT, topics: [topic, pad(otherWallet), pad(chain.to ?? wallet)], data: `0x${((chain.usdc ?? 500) * 1000000).toString(16)}` }],
    };
    const results: Record<string, unknown> = {
      eth_chainId: "0x2105",
      eth_getTransactionReceipt: receipt,
      eth_blockNumber: `0x${(100 + (chain.confirmations ?? 20) - 1).toString(16)}`,
      eth_getBlockByNumber: { timestamp: `0x${(Math.floor(Date.now() / 1000) - (chain.ageSeconds ?? 60)).toString(16)}` },
    };
    return Response.json({ result: results[body.method] });
  }));
  return emails;
}

let visitor = 0;
function request(body: Record<string, unknown>, origin = "https://flathack.space") {
  visitor += 1;
  return new Request("https://flathack.space/api/sponsor", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, Host: "flathack.space", "X-Forwarded-For": `10.0.0.${visitor}` },
    body: JSON.stringify(body),
  });
}

const check = () => checkUsdcPayment({ txHash, wallet, minimumUsdc: 500, rpcUrl: "https://rpc.test" });
const details = { packageId: "gold", txHash, name: "Sam", company: "Acme", email: "sam@example.com", website: "", contactDetail: "@sam", contactMethod: "X", country: "USA", involvement: "", message: "Visit http://spam.example", consent: true };

beforeEach(() => {
  vi.stubEnv("SPONSOR_WALLET_ADDRESS", wallet);
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("SPONSOR_FROM_EMAIL", "Flat Hack 605 <sponsors@example.com>");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("USDC payment check", () => {
  it("accepts a full, confirmed USDC payment to our address", async () => {
    mockServices();
    expect(await check()).toEqual({ ok: true, amount: 500 });
  });

  it.each<[string, Chain]>([
    ["another token", { token: `0x${"3".repeat(40)}` }],
    ["another recipient", { to: otherWallet }],
    ["too little", { usdc: 499 }],
    ["a failed transaction", { status: "0x0" }],
    ["an unknown transaction", { missing: true }],
    ["too few confirmations", { confirmations: 2 }],
    ["an old payment", { ageSeconds: 24 * 60 * 60 }],
  ])("rejects %s", async (_label, chain) => {
    mockServices(chain);
    expect((await check()).ok).toBe(false);
  });
});

describe("transaction input", () => {
  it("accepts a bare hash or an explorer link", () => {
    expect(extractTransactionHash(` ${txHash} `)).toBe(txHash);
    expect(extractTransactionHash(`https://basescan.org/tx/${txHash}`)).toBe(txHash);
    expect(extractTransactionHash("not a hash")).toBe("not a hash");
  });
});

describe("sponsor API", () => {
  it("holds the payment to the chosen package price", async () => {
    const emails = mockServices({ usdc: 500 });
    expect((await submit(request({ ...details, packageId: "title" }))).status).toBe(422);
    expect(emails).toHaveLength(0);
  });

  it("sends details to the organizers only, before any payment", async () => {
    const emails = mockServices();
    expect((await enquire(request({ ...details, txHash: undefined }))).status).toBe(200);
    expect(emails).toHaveLength(1);
    expect(emails[0].body.to).toEqual(["flathacks605@gmail.com"]);
    expect(emails[0].body.text).toContain("NOT a payment confirmation");
    expect(emails[0].key).toMatch(/^sponsor-enquiry\/[0-9a-f]{64}$/);
  });

  it("accepts product partners, and rejects unknown packages and outside requests", async () => {
    mockServices();
    expect((await enquire(request({ ...details, packageId: "product" }))).status).toBe(200);
    expect((await enquire(request({ ...details, packageId: "free" }))).status).toBe(400);
    expect((await enquire(request(details, "https://attacker.example"))).status).toBe(403);
  });

  it("does not claim details were received when the email fails", async () => {
    mockServices({}, () => Response.json({}, { status: 500 }));
    expect((await enquire(request(details))).status).toBe(502);
  });

  it("blocks requests from other websites", async () => {
    mockServices();
    expect((await submit(request(details, "https://attacker.example"))).status).toBe(403);
  });

  it("sends no email without a real payment", async () => {
    const emails = mockServices({ to: otherWallet });
    expect((await submit(request(details))).status).toBe(422);
    expect(emails).toHaveLength(0);
  });

  it("emails the organizers and sends the sponsor only fixed text, keyed to the payment", async () => {
    const emails = mockServices();
    expect((await submit(request(details))).status).toBe(200);
    expect(emails.map((email) => [email.key, email.body.to[0]])).toEqual([
      [`sponsor-lead/${txHash}`, "flathacks605@gmail.com"],
      [`sponsor-thanks/${txHash}`, "sam@example.com"],
    ]);
    expect(emails[0].body.text).toContain("Acme");
    expect(emails[1].body.text).not.toMatch(/Acme|spam\.example/);
  });

  it("does not send a second confirmation when a payment is reused with new details", async () => {
    const emails = mockServices({}, () => Response.json({ name: "invalid_idempotent_request" }, { status: 409 }));
    expect((await submit(request({ ...details, email: "other@example.com" }))).status).toBe(409);
    expect(emails).toHaveLength(1);
  });

  it("does not report success when the organizers can't be emailed", async () => {
    mockServices({}, () => Response.json({}, { status: 500 }));
    expect((await submit(request(details))).status).toBe(502);
  });

  it("rejects incomplete or malformed details", async () => {
    mockServices();
    expect((await submit(request({ ...details, email: "a@b.com, c@d.com" }))).status).toBe(400);
    expect((await submit(request({ ...details, consent: false }))).status).toBe(400);
  });

  it("keeps the form and confirmation closed without an email key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    mockServices();
    expect((await enquire(request(details))).status).toBe(503);
    expect((await submit(request(details))).status).toBe(503);
  });
});
