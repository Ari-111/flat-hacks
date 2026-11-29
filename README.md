# Flat Hack 605

A responsive event site for the 36-hour Flat Hack 605 product-and-revenue challenge.
It combines documentary workspace photography with the existing editorial artwork
and motion system.

Application routes live in `src/app`, reusable page sections and UI live in
`src/components`, and editable homepage content lives in `src/content/home.ts`.

## Setup

```bash
mise install
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` before a
production deployment so canonical, sitemap, and social metadata use the live domain.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Confirmed dates and competition facts live in `src/lib/site.ts`. Application,
sponsor, livestream, and social destinations remain environment-driven. The public
contact email is set in `src/lib/site.ts`.
The full address, exact GPU model, registration fee, and final payment policy stay
unpublished until confirmed.

## Sponsorship pages

- `/sponsors`: international packages in US dollars.
- `/sponsors/india`: rupee packages, arranged by email.
- `/sponsors/pay`: USDC on Base payment details with the Airtable sponsor form below.
  The form link is `airtableSponsorForm` in `src/lib/site.ts`. Payments are checked by
  hand while the Airtable form is in use. Clearing the link restores the built-in form,
  described below (update the privacy notice if you do).

The receiving address and sender are set in `src/lib/sponsorServer.ts`. Set
`RESEND_API_KEY` to turn on the form and emails. Without it, the page still shows the
payment address and asks sponsors to send their details by email. Package spots are set
in `src/content/home.ts`; update them when one is sold. Never add wallet private keys, recovery phrases, or exchange
API keys: payments are checked from public chain data.

Limits to know about:

- A payment can be confirmed automatically for 23 hours.
- Transaction hashes are public, so confirm by hand that the person who submitted the
  form made the payment before delivering anything.
- Package spot limits are not enforced by the site.
- Rate limiting is held in memory for each server instance.
- There is no database: the organizer email is the record of a submission. A sponsor who pays but never confirms
  generates no payment email, so check the wallet too.
