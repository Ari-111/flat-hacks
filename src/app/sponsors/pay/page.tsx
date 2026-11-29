import QRCode from "qrcode";
import { DetailPage } from "@/components/layout/DetailPage";
import { SponsorPayment } from "@/components/sections/SponsorPayment";
import { internationalSponsorships } from "@/content/home";
import { emailHref, event, pageMetadata } from "@/lib/site";
import { sponsorConfig } from "@/lib/sponsorServer";

export const metadata = { ...pageMetadata("Sponsor payment", "Pay for a Flat Hack 605 sponsorship in USDC on Base.", "/sponsors/pay"), robots: { index: false, follow: false } };

// Read the payment settings on each request, so they are never frozen into a build.
export const dynamic = "force-dynamic";

export default async function SponsorPayPage({ searchParams }: { searchParams: Promise<{ package?: string | string[] }> }) {
  const requested = (await searchParams).package;
  const config = sponsorConfig();
  const contact = emailHref(event.contactEmail);
  const qrCode = config ? `data:image/svg+xml;base64,${Buffer.from(await QRCode.toString(config.wallet, { type: "svg", margin: 2, errorCorrectionLevel: "M" })).toString("base64")}` : "";

  return (
    <DetailPage kicker="SPONSOR PAYMENT" title="Fund the build." intro="Pay in USDC on Base, confirm your payment, then tell us about your brand. We’ll contact you personally.">
      <section className="detail-callout">
        <h2>Before you pay</h2>
        <p>Email us first to check that your package is still available and to agree what’s included and what happens if plans change. Only pay using the address shown on this page. We never send a different address by direct message.</p>
        {contact && <a className="text-link" href={contact}>Email {event.contactEmail} →</a>}
      </section>
      {config
        ? <SponsorPayment packages={internationalSponsorships.map(({ id, name, price }) => ({ id, name, price }))} wallet={config.wallet} qrCode={qrCode} initialPackage={typeof requested === "string" ? requested : ""} />
        : <section><h2>Online payment isn’t open yet.</h2><p>Please don’t send any payment. Email us and we’ll help you with sponsorship.</p></section>}
    </DetailPage>
  );
}
