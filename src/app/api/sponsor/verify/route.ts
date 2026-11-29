import { internationalSponsorships } from "@/content/home";
import { checkUsdcPayment, isTransactionHash } from "@/lib/payments";
import { readRequest, reply, sponsorConfig } from "@/lib/sponsorServer";

export async function POST(request: Request) {
  const config = sponsorConfig();
  if (!config) return reply(503, "Online payment is not available yet.");

  const read = await readRequest(request);
  if ("error" in read) return read.error;

  const { txHash, packageId } = read.body;
  const selected = internationalSponsorships.find((item) => item.id === packageId);
  if (!selected) return reply(400, "Choose a sponsorship package.");
  if (!isTransactionHash(txHash)) return reply(400, "Enter the full transaction hash. It starts with 0x and has 66 characters.");

  const payment = await checkUsdcPayment({ txHash, wallet: config.wallet, minimumUsdc: selected.usd, rpcUrl: config.rpcUrl });
  if (!payment.ok) return reply(payment.status, payment.message);

  return reply(200, "Payment confirmed.", { amount: payment.amount });
}
