import Link from "next/link";
import { DetailPage } from "@/components/layout/DetailPage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { internationalSponsorships, productPartner, sponsorReach } from "@/content/home";
import { event, emailHref, externalHref, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Sponsors", "Founding partnership opportunities for Flat Hack 605.", "/sponsors");

export default function SponsorsPage() {
  const sponsor = externalHref(event.sponsorUrl);
  const email = emailHref(event.sponsorEmail) ?? emailHref(event.contactEmail);
  const packages = [...internationalSponsorships.map((item) => ({ name: item.name, price: item.price, benefits: item.benefits, spots: item.spots as string, payId: item.id as string })), { name: productPartner[0], price: productPartner[1], benefits: productPartner[2], spots: "By agreement", payId: "" }];
  return <DetailPage kicker="FOUNDING PARTNERS" title="Help power 36 hours of building." intro="Don’t just put your logo on it. Join six teams as they build and sell real products on December 26–27, 2026.">
    <section className="detail-callout"><h2>Fund it and take part</h2><p>Your support covers food, media, and event operations. Bring your tools, give teams credits, mentor them, or run your own challenge, and we’ll carry your brand through the event. Sponsor challenges don’t change who wins the GPU.</p><ButtonLink href={sponsor ?? email} target={sponsor ? "_blank" : undefined} rel={sponsor ? "noopener noreferrer" : undefined} unavailableLabel="Sponsor inquiry link coming soon">Start a sponsor conversation</ButtonLink></section>
    <section><h2>Where your brand shows up</h2><ul className="sponsor-reach" aria-label="Sponsor visibility">{sponsorReach.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ul></section>
    <div className="sponsor-detail-grid">{packages.map((item) => <article key={item.name}><p className="section-kicker">{item.name} · {item.spots}</p><h2>{item.price}</h2><p>{item.benefits}</p>{item.payId && <Link className="text-link" href={`/sponsors/pay?package=${item.payId}`}>Pay for {item.name} →</Link>}</article>)}</div>
    <section><h2>How it works</h2><p>Email us to check availability and agree what’s included. Then pay in USDC on the Base network, confirm the payment, and send us your details. We’ll contact you personally.</p><p><Link className="button button-dark" href="/sponsors/pay">Pay for your sponsorship</Link></p><p className="legal-note">Packages are subject to availability and agreement. Paid social content is labelled as a partnership. Flat Hack 605 does not guarantee audience size, livestream viewership, engagement, or commercial results.</p><Link className="text-link" href="/sponsors/india">Sponsoring from India? See rupee packages →</Link></section>
  </DetailPage>;
}
