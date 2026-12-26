import type { Metadata } from "next";

export const site = {
  name: "Flat Hack 605",
  title: "Flat Hack 605 — Build. Launch. Earn.",
  description: "A 36-hour livestreamed hackathon where six experienced teams build, launch, and race to earn their first $100 in verified product revenue.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export function pageMetadata(title: string, description: string, path: `/${string}`): Metadata {
  const resolvedTitle = `${title} — ${site.name}`;
  const image = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name} — 36 hours, 6 teams, one flat` };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: resolvedTitle, description, type: "website", siteName: site.name, url: path, images: [image] },
    twitter: { card: "summary_large_image", title: resolvedTitle, description, images: [image.url] },
  };
}

export const event = {
  applicationDeadline: "2027-01-02T23:59:00+05:30",
  interviewsStart: "2027-01-03T00:00:00+05:30",
  onboardingStart: "2027-01-05T00:00:00+05:30",
  eventDayStart: "2027-01-09T00:00:00+05:30",
  startAt: "2027-01-09T10:00:00+05:30",
  endAt: "2027-01-10T22:00:00+05:30",
  applicationUrl: "https://docs.google.com/forms/d/e/1FAIpQLSew8E_r6dVWRXDivq7UbVaN1POJKsLHOlgnjsDjAD7ZxPS10w/viewform",
  sponsorUrl: process.env.NEXT_PUBLIC_SPONSOR_URL ?? "",
  sponsorEmail: process.env.NEXT_PUBLIC_SPONSOR_EMAIL ?? "",
  livestreamUrl: process.env.NEXT_PUBLIC_LIVESTREAM_URL ?? "",
  contactEmail: "flathacks605@gmail.com",
  // Paste the share link of the Airtable sponsor form here to show it on /sponsors/pay.
  airtableSponsorForm: "https://airtable.com/appcAEcGTbgpsReKA/pagrxgQ1mazMxZtom/form" as string,
  whatsappGroup: "https://chat.whatsapp.com/IQ1o1caoasrItIlFKatF1h",
  socials: [
    { label: "FlatHack Instagram", url: "https://www.instagram.com/flathack.space/" },
    { label: "Money Boyz Instagram", url: "https://www.instagram.com/moneyy.boyzz/" },
    { label: "FlatHack X", url: "https://x.com/flathacks605" },
    { label: "FlatHack YouTube", url: "https://www.youtube.com/@FlatHacks605" },
  ],
} as const;

export function externalHref(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

// Turns an Airtable form share link into its embeddable address. Anything not on airtable.com is rejected.
export function airtableEmbedUrl(url: string): string | null {
  const safe = externalHref(url);
  if (!safe) return null;
  const parsed = new URL(safe);
  if (parsed.hostname !== "airtable.com") return null;
  if (!parsed.pathname.startsWith("/embed/")) parsed.pathname = `/embed${parsed.pathname}`;
  return parsed.toString();
}

export function emailHref(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : null;
}

export type EventPhase = "applications" | "closed" | "interviews" | "onboarding" | "upcoming" | "live" | "complete";

export function eventStatus(now: number): { phase: EventPhase; label: string; target?: string } {
  if (now < Date.parse(event.applicationDeadline)) return { phase: "applications", label: "Applications close in", target: event.applicationDeadline };
  if (now < Date.parse(event.interviewsStart)) return { phase: "closed", label: "Applications closed · interviews January 3–4" };
  if (now < Date.parse(event.onboardingStart)) return { phase: "interviews", label: "Online interviews · January 3–4" };
  if (now < Date.parse(event.eventDayStart)) return { phase: "onboarding", label: "Final team onboarding" };
  if (now < Date.parse(event.startAt)) return { phase: "upcoming", label: "The hackathon begins in", target: event.startAt };
  if (now < Date.parse(event.endAt)) return { phase: "live", label: "Flat Hack 605 is live now" };
  return { phase: "complete", label: "Flat Hack 605 is complete" };
}
