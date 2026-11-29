// Checks a USDC payment on the Base network using public chain data only.
// No wallet keys or exchange credentials are needed, and none should be added here.

// Native USDC on Base, as listed by Circle. Bridged "USDbC" is a different token and is rejected.
export const USDC_BASE_CONTRACT = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";
const BASE_CHAIN_ID = 8453;
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const USDC_UNIT = 1000000;

export const MIN_CONFIRMATIONS = 15;
// Must stay below the 24 hours that Resend remembers an idempotency key,
// so that one payment can never produce a second confirmation email.
export const MAX_PAYMENT_AGE_SECONDS = 23 * 60 * 60;

export type PaymentCheck = { ok: true; amount: number } | { ok: false; status: number; message: string };

export function isWalletAddress(value: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(value) && !/^0x0{40}$/.test(value);
}

export function isTransactionHash(value: unknown): value is string {
  return typeof value === "string" && /^0x[0-9a-fA-F]{64}$/.test(value);
}

type Log = { address: string; topics: string[]; data: string };
type Receipt = { status: string; blockNumber: string; logs: Log[] } | null;

async function rpc<T>(url: string, method: string, params: unknown[]): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Base RPC returned ${response.status}`);
  const body = (await response.json()) as { result?: T; error?: unknown };
  if (body.error || body.result === undefined) throw new Error(`Base RPC ${method} failed`);
  return body.result;
}

const failed = (status: number, message: string): PaymentCheck => ({ ok: false, status, message });

export async function checkUsdcPayment({ txHash, wallet, minimumUsdc, rpcUrl, now = Date.now() }: {
  txHash: string;
  wallet: string;
  minimumUsdc: number;
  rpcUrl: string;
  now?: number;
}): Promise<PaymentCheck> {
  try {
    if (Number(await rpc<string>(rpcUrl, "eth_chainId", [])) !== BASE_CHAIN_ID) throw new Error("RPC is not Base mainnet");

    const receipt = await rpc<Receipt>(rpcUrl, "eth_getTransactionReceipt", [txHash]);
    if (!receipt) return failed(404, "We can't see this transaction on Base yet. Check the hash and network, then try again in a minute.");
    if (receipt.status !== "0x1") return failed(422, "This transaction failed on the network, so no payment was made.");

    const recipient = `0x${wallet.slice(2).toLowerCase().padStart(64, "0")}`;
    const units = receipt.logs
      .filter((log) => log.address.toLowerCase() === USDC_BASE_CONTRACT && log.topics.length === 3 && log.topics[0].toLowerCase() === TRANSFER_TOPIC && log.topics[2].toLowerCase() === recipient)
      .reduce((total, log) => total + BigInt(log.data), BigInt(0));

    if (units === BigInt(0)) return failed(422, "This transaction did not send USDC on Base to our address.");
    if (units < BigInt(minimumUsdc) * BigInt(USDC_UNIT)) return failed(422, "The USDC received is less than the price of this package. Email us before sending anything else.");

    const latest = Number(await rpc<string>(rpcUrl, "eth_blockNumber", []));
    if (latest - Number(receipt.blockNumber) + 1 < MIN_CONFIRMATIONS) return failed(409, "Payment found and still confirming. Try again in a minute.");

    const block = await rpc<{ timestamp: string }>(rpcUrl, "eth_getBlockByNumber", [receipt.blockNumber, false]);
    if (now / 1000 - Number(block.timestamp) > MAX_PAYMENT_AGE_SECONDS) return failed(422, "This payment is too old to confirm automatically. Email us the transaction hash and we'll check it by hand.");

    return { ok: true, amount: Number(units) / USDC_UNIT };
  } catch (error) {
    console.error("Payment check failed", error instanceof Error ? error.message : error);
    return failed(502, "We couldn't reach the Base network. Your payment is not affected. Try again shortly.");
  }
}
