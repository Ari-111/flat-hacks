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
sponsor, livestream, contact, and social destinations remain environment-driven.
The full address, exact GPU model, registration fee, and final payment policy stay
unpublished until confirmed.

## Sponsorship pages

- `/sponsors`: international packages in US dollars.
- `/sponsors/india`: rupee packages, arranged by email.
- `/sponsors/pay`: USDC on Base payment, followed by the sponsor form.

The payment page stays closed until `SPONSOR_WALLET_ADDRESS`, `RESEND_API_KEY`, and
`SPONSOR_FROM_EMAIL` are set (see `.env.example`). `SPONSOR_FROM_EMAIL` must use a
domain verified in Resend. Never add wallet private keys, recovery phrases, or exchange
API keys: payments are checked from public chain data.

Limits to know about:

- A payment can be confirmed automatically for 23 hours.
- Transaction hashes are public, so confirm by hand that the person who submitted the
  form made the payment before delivering anything.
- Package spot limits are not enforced by the site.
- Rate limiting is held in memory for each server instance.
- There is no database: the organizer email is the record of a submission. A payer who
  never submits the form generates no email, so check the wallet too.
