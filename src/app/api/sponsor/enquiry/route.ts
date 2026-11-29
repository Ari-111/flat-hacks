import { createHash } from "node:crypto";
import { internationalSponsorships, productPartner } from "@/content/home";
import { readRequest, reply, sendEmail, sponsorConfig } from "@/lib/sponsorServer";
import { detailFields, longFields, parseDetails } from "@/lib/sponsorDetails";

// Saves a sponsor's details, before any payment, by emailing them to the organizers.
export async function POST(request: Request) {
  const config = sponsorConfig();
  if (!config?.emailReady) return reply(503, "The form is not available yet. Please email us instead.");

  const read = await readRequest(request);
  if ("error" in read) return read.error;

  const { packageId } = read.body;
  const selected = internationalSponsorships.find((item) => item.id === packageId);
  const packageName = selected ? `${selected.name} (${selected.price})` : packageId === "product" ? productPartner[0] : null;
  if (!packageName) return reply(400, "Choose a sponsorship package.");

  const parsed = parseDetails(read.body);
  if ("error" in parsed) return reply(400, parsed.error);
  const { details } = parsed;

  const text = [
    "A sponsor filled in the form. This is NOT a payment confirmation.",
    "",
    `Package: ${packageName}`,
    `Preferred contact: ${details.contactMethod}`,
    ...[...detailFields, ...longFields].map((field) => `${field.label}: ${details[field.name] || "-"}`),
  ].join("\n");

  // The same submission sent twice (a double click or a retry) produces one email.
  const sent = await sendEmail({
    apiKey: config.resendKey,
    idempotencyKey: `sponsor-enquiry/${createHash("sha256").update(text).digest("hex")}`,
    from: config.from,
    to: config.inbox,
    replyTo: details.email,
    subject: `New sponsor enquiry: ${details.company} · ${packageName}`,
    text,
  });
  if (sent !== "sent") return reply(502, `We couldn't send your details. Try again, or email ${config.inbox}.`);

  return reply(200, selected ? "Details received. After you pay, add your transaction hash and send again." : "Thank you. We've received your details and we'll contact you personally.");
}
