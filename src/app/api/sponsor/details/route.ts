import { internationalSponsorships } from "@/content/home";
import { checkUsdcPayment, isTransactionHash } from "@/lib/payments";
import { readRequest, reply, sendEmail, sponsorConfig } from "@/lib/sponsorServer";
import { detailFields, longFields, parseDetails } from "@/lib/sponsorDetails";

export async function POST(request: Request) {
  const config = sponsorConfig();
  if (!config?.emailReady) return reply(503, "Automatic confirmation is not available yet. Please email us your transaction hash.");

  const read = await readRequest(request);
  if ("error" in read) return read.error;

  const { txHash, packageId } = read.body;
  const selected = internationalSponsorships.find((item) => item.id === packageId);
  if (!selected || !isTransactionHash(txHash)) return reply(400, "Enter the full transaction hash. It starts with 0x and has 66 characters.");

  const parsed = parseDetails(read.body);
  if ("error" in parsed) return reply(400, parsed.error);
  const { details } = parsed;

  // Never trust the browser's word that payment was confirmed: check the chain again.
  const payment = await checkUsdcPayment({ txHash, wallet: config.wallet, minimumUsdc: selected.usd, rpcUrl: config.rpcUrl });
  if (!payment.ok) return reply(payment.status, payment.message);

  const hash = txHash.toLowerCase();
  const transaction = `https://basescan.org/tx/${hash}`;
  const contactUs = `Email ${config.inbox} with your transaction hash.`;

  const lead = await sendEmail({
    apiKey: config.resendKey,
    idempotencyKey: `sponsor-lead/${hash}`,
    from: config.from,
    to: config.inbox,
    replyTo: details.email,
    subject: `Sponsor payment: ${selected.name} (${payment.amount} USDC)`,
    text: [
      "A sponsor submitted their details for a USDC payment on Base.",
      "Before delivering anything: check the funds in your wallet and confirm this person made the payment. Transaction hashes are public, so someone else could submit one.",
      "",
      `Package: ${selected.name} (${selected.price})`,
      `Received: ${payment.amount} USDC`,
      `Transaction: ${transaction}`,
      "",
      `Preferred contact: ${details.contactMethod}`,
      ...[...detailFields, ...longFields].map((field) => `${field.label}: ${details[field.name] || "-"}`),
    ].join("\n"),
  });
  if (lead === "duplicate") return reply(409, `Details were already submitted for this payment. To change them, or if you didn't submit them: ${contactUs}`);
  if (lead === "failed") return reply(502, `We couldn't send your details. Try again, or: ${contactUs}`);

  // Only fixed text goes to the address typed into the form, so it can't be used to send someone else's message.
  const thanks = await sendEmail({
    apiKey: config.resendKey,
    idempotencyKey: `sponsor-thanks/${hash}`,
    from: config.from,
    to: details.email,
    replyTo: config.inbox,
    subject: "Thanks for sponsoring Flat Hack 605",
    text: [
      "Thank you for sponsoring Flat Hack 605 (December 26–27, 2026).",
      "",
      `We found a payment of ${payment.amount} USDC on Base for the ${selected.name} package.`,
      `Transaction: ${transaction}`,
      "",
      "We'll contact you personally to confirm your details and what your package includes.",
      "If you did not make this request, reply to this email.",
    ].join("\n"),
  });
  if (thanks !== "sent") return reply(200, `We received your details, but couldn't send your confirmation email. We'll contact you. You can also: ${contactUs}`);

  return reply(200, "Thank you. We've received your details and sent a confirmation to your email. We'll contact you personally.");
}
