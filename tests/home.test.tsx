import { act } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import ApplyPage from "@/app/apply/page";
import RulesPage from "@/app/rules/page";
import SponsorsPage from "@/app/sponsors/page";
import IndiaSponsorsPage from "@/app/sponsors/india/page";
import PrivacyPage from "@/app/privacy/page";
import { Countdown, parseManualDays, timeUntil } from "@/components/motion/Countdown";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SponsorPayment } from "@/components/sections/SponsorPayment";
import { airtableEmbedUrl, emailHref, eventStatus, externalHref, pageMetadata } from "@/lib/site";
import nextConfig from "../next.config";

vi.mock("next/image", () => ({
  default: ({ alt, fill: _fill, priority: _priority, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) => {
    void _fill;
    void _priority;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt ?? ""} {...props} />;
  },
}));

describe("Flat Hack 605 website", () => {
  it("renders the revenue-focused homepage and real workspace proof", () => {
    const { container } = render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: /36 hours.*one flat/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /watch the launch/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /play flat hack: first team to \$100 wins the gpu/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /flat hack poster/i })).toHaveAttribute("href", "https://www.instagram.com/flathack.space/p/DgvALlFM9aX/");
    expect(screen.queryByText("Reels")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /play the flat is ready/i })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /can you make something people will pay for/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /first to.*\$100 wins/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /experienced builders.*two people per team/i })).toBeInTheDocument();
    expect(screen.getByAltText(/shared worktable inside flat 605/i)).toHaveAttribute("src", "/assets/flat-605-worktable.webp");
    expect(screen.getByAltText(/exterior view near the flat 605 event venue/i)).toHaveAttribute("src", "/assets/flat-605-exterior.webp");
    expect(screen.queryByText("Application link coming soon")).not.toBeInTheDocument();
    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: /apply/i })).toHaveAttribute(
      "href",
      "https://docs.google.com/forms/d/e/1FAIpQLSew8E_r6dVWRXDivq7UbVaN1POJKsLHOlgnjsDjAD7ZxPS10w/viewform",
    );
    const socialNavigation = within(screen.getByRole("navigation", { name: "Official social links" }));
    [
      ["FlatHack Instagram ↗", "https://www.instagram.com/flathack.space/"],
      ["Money Boyz Instagram ↗", "https://www.instagram.com/moneyy.boyzz/"],
      ["FlatHack X ↗", "https://x.com/flathacks605"],
      ["FlatHack YouTube ↗", "https://www.youtube.com/@FlatHacks605"],
    ].forEach(([name, href]) => {
      expect(socialNavigation.getByRole("link", { name })).toHaveAttribute("href", href);
    });
    expect(screen.getByRole("link", { name: "Join the WhatsApp group" })).toHaveAttribute(
      "href",
      "https://chat.whatsapp.com/IQ1o1caoasrItIlFKatF1h",
    );
    expect(container.textContent).not.toMatch(/Flat Hack 604|Contra Labs/i);
  });

  it("shows sponsor reach, livestream, video coverage, and current packages", () => {
    render(<SponsorsPage />);
    const visibility = within(screen.getByRole("list", { name: "Sponsor visibility" }));
    expect(visibility.getByRole("heading", { name: "1.2M+ Instagram reach" })).toBeInTheDocument();
    expect(visibility.getByRole("heading", { name: "36-hour livestream" })).toBeInTheDocument();
    expect(visibility.getByText(/lots of videos will be made during the event/i)).toBeInTheDocument();
    ["$1,000", "$500", "$200", "Credits or tools"].forEach((amount) => {
      expect(screen.getByRole("heading", { name: amount })).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: "Pay for your sponsorship" })).toHaveAttribute("href", "/sponsors/pay");
    expect(screen.getByRole("link", { name: /pay for gold partner/i })).toHaveAttribute("href", "/sponsors/pay?package=gold");
    expect(document.body.textContent).not.toContain("₹12,000");
  });

  it("keeps rupee packages on the India page without a crypto payment link", () => {
    const { container } = render(<IndiaSponsorsPage />);
    ["₹12,000", "₹8,000", "₹4,000", "₹5,000", "Custom / in-kind"].forEach((amount) => {
      expect(screen.getByRole("heading", { name: amount })).toBeInTheDocument();
    });
    expect(container.querySelector('a[href="/sponsors/pay"]')).toBeNull();
  });

  it("shows the payment details and the sponsor form on the same screen", () => {
    const props = { packages: [{ id: "gold", name: "Gold partner", price: "$500", spots: "2 spots", payable: true }], wallet: "0xB6823537062dB25c8edb147BfcA2c4df48281934", qrCode: "data:image/svg+xml;base64,", contactEmail: "team@example.com", initialPackage: "gold" };
    const view = render(<SponsorPayment {...props} emailReady />);
    expect(screen.getByRole("img", { name: /usdc receiving address/i })).toBeInTheDocument();
    expect(screen.getByText(props.wallet)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send my details" })).toBeInTheDocument();
    view.unmount();

    render(<SponsorPayment {...props} emailReady={false} airtableEmbed="https://airtable.com/embed/appTest/shrTest" />);
    expect(screen.getByText(props.wallet)).toBeInTheDocument();
    expect(screen.getByTitle("Flat Hack 605 sponsor form")).toHaveAttribute("src", "https://airtable.com/embed/appTest/shrTest");
  });

  it("opens with both the wallet and the Airtable form, before a package is chosen", () => {
    render(<SponsorPayment packages={[{ id: "gold", name: "Gold partner", price: "$500", spots: "2 spots", payable: true }]} wallet="0xB6823537062dB25c8edb147BfcA2c4df48281934" qrCode="data:image/svg+xml;base64," contactEmail="team@example.com" emailReady={false} airtableEmbed="https://airtable.com/embed/appTest/pagTest/form" />);
    expect(screen.getByRole("img", { name: /usdc receiving address/i })).toBeInTheDocument();
    expect(screen.getByTitle("Flat Hack 605 sponsor form")).toBeInTheDocument();
  });

  it("embeds only genuine Airtable forms", () => {
    expect(airtableEmbedUrl("https://airtable.com/appTest/shrTest")).toBe("https://airtable.com/embed/appTest/shrTest");
    expect(airtableEmbedUrl("https://airtable.com.evil.example/shrTest")).toBeNull();
    expect(airtableEmbedUrl("")).toBeNull();
  });

  it("uses the approved in-page navigation hierarchy", () => {
    render(<Home />);
    const navigation = within(screen.getByRole("navigation", { name: "Primary navigation" }));
    expect(navigation.getByRole("link", { name: "Challenge" })).toHaveAttribute("href", "#challenge");
    expect(navigation.getByRole("link", { name: "Apply" })).toHaveAttribute("href", "#apply");
    expect(navigation.getByRole("link", { name: "Timeline" })).toHaveAttribute("href", "#timeline");
    expect(navigation.getByRole("link", { name: "Sponsors" })).toHaveAttribute("href", "#sponsors");
  });

  it("reveals the rule behind every challenge stage", () => {
    render(<Home />);
    const card = screen.getByRole("button", { name: /build/i });
    expect(card).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(card);
    expect(card).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/ship a real software or digital product/i)).toBeInTheDocument();
  });

  it("opens and closes the mobile navigation", () => {
    render(<Home />);
    const toggle = screen.getByRole("button", { name: "Open navigation" });
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the ten-frame intro and ends on the hero image", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll(".intro-frame")).toHaveLength(10);
    expect(container.querySelector(".intro-frame--final")).toHaveAttribute("src", "/assets/flat-hack-hero-poster.webp");
    expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Replay opening animation" })).toBeInTheDocument();
  });

  it("renders every supporting route", () => {
    const pages = [
      [<ApplyPage key="apply" />, /apply to flat hack 605/i],
      [<RulesPage key="rules" />, /real revenue needs clear rules/i],
      [<SponsorsPage key="sponsors" />, /help power 36 hours of building/i],
      [<PrivacyPage key="privacy" />, /what this website does/i],
    ] as const;
    pages.forEach(([page, heading]) => {
      const view = render(page);
      expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
      view.unmount();
    });
  });

  it("calculates countdowns and event phases deterministically", () => {
    expect(timeUntil("", Date.now())).toBeNull();
    expect(timeUntil("2026-12-26T10:00:00+05:30", Date.parse("2026-12-25T10:00:00+05:30"))).toEqual([1, 0, 0, 0]);
    expect(parseManualDays("12")).toBe(12);
    expect(parseManualDays("")).toBeNull();
    expect(parseManualDays("-1")).toBeNull();
    expect(parseManualDays("1.5")).toBeNull();
    expect(eventStatus(Date.parse("2027-01-01T12:00:00+05:30")).phase).toBe("applications");
    expect(eventStatus(Date.parse("2027-01-03T12:00:00+05:30")).phase).toBe("interviews");
    expect(eventStatus(Date.parse("2027-01-04T12:00:00+05:30")).phase).toBe("interviews");
    expect(eventStatus(Date.parse("2027-01-09T12:00:00+05:30")).phase).toBe("live");
    expect(eventStatus(Date.parse("2027-01-11T12:00:00+05:30")).phase).toBe("complete");
  });

  it("accepts only safe configured destinations", () => {
    expect(externalHref("https://forms.gle/example")).toBe("https://forms.gle/example");
    expect(externalHref("http://example.com/form")).toBeNull();
    expect(externalHref("javascript:alert(1)")).toBeNull();
    expect(emailHref("team@example.com")).toBe("mailto:team@example.com");
    expect(emailHref("not-an-email")).toBeNull();
  });

  it("publishes route-specific SEO metadata", () => {
    const metadata = pageMetadata("Apply", "Apply to the event.", "/apply");
    expect(metadata.alternates).toEqual({ canonical: "/apply" });
    expect(metadata.openGraph).toMatchObject({
      title: "Apply — Flat Hack 605",
      description: "Apply to the event.",
      url: "/apply",
    });
    expect(metadata.twitter).toMatchObject({ title: "Apply — Flat Hack 605" });
  });

  it("configures browser security headers", async () => {
    const routes = await nextConfig.headers?.();
    const headers = Object.fromEntries((routes?.[0]?.headers ?? []).map(({ key, value }) => [key, value]));
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["X-Frame-Options"]).toBe("DENY");
  });

  it("hydrates time-dependent UI without changing the initial server markup", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const countdownContainer = document.createElement("div");
    const buttonContainer = document.createElement("div");
    countdownContainer.innerHTML = renderToString(<Countdown />);
    buttonContainer.innerHTML = renderToString(<ButtonLink href="https://example.com/apply" expiresAt="2000-01-01T00:00:00Z">Apply now</ButtonLink>);
    expect(countdownContainer.textContent).toContain("Loading current status");

    const countdownRoot = hydrateRoot(countdownContainer, <Countdown />);
    const buttonRoot = hydrateRoot(buttonContainer, <ButtonLink href="https://example.com/apply" expiresAt="2000-01-01T00:00:00Z">Apply now</ButtonLink>);
    await act(async () => { await new Promise((resolve) => window.setTimeout(resolve, 20)); });

    expect(errors.mock.calls.flat().join(" ")).not.toMatch(/hydration|did not match/i);
    await act(async () => { countdownRoot.unmount(); buttonRoot.unmount(); });
    errors.mockRestore();
  });
});
