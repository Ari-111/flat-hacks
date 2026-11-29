import Link from "next/link";
import { DetailPage } from "@/components/layout/DetailPage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { indiaSponsorships, sponsorReach } from "@/content/home";
import { event, emailHref, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Sponsors in India", "Rupee sponsorship packages for Indian brands at Flat Hack 605.", "/sponsors/india");

export default function IndiaSponsorsPage() {
  const email = emailHref(event.sponsorEmail) ?? emailHref(event.contactEmail);
  return <DetailPage kicker="PARTNERS IN INDIA" title="Back Indian builders." intro="Rupee packages for brands in India, for our 36-hour build on December 26–27, 2026.">
    <section className="detail-callout"><h2>Talk to us first</h2><p>Tell us your brand, the package you like, and how you’d like to take part. We’ll confirm what’s included and how to pay in rupees. Please don’t send money before we confirm.</p><ButtonLink href={email} unavailableLabel="Sponsor inquiry link coming soon">Email the sponsor team</ButtonLink></section>
    <section><h2>Where your brand shows up</h2><ul className="sponsor-reach" aria-label="Sponsor visibility">{sponsorReach.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ul></section>
    <div className="sponsor-detail-grid">{indiaSponsorships.map(([name, amount, benefits]) => <article key={name}><p className="section-kicker">{name}</p><h2>{amount}</h2><p>{benefits}</p></article>)}</div>
    <section><p className="legal-note">Prices are in INR and packages are subject to agreement. Flat Hack 605 does not guarantee audience size, livestream viewership, engagement, or commercial results.</p><Link className="text-link" href="/sponsors">Sponsoring from outside India? See international packages →</Link></section>
  </DetailPage>;
}
