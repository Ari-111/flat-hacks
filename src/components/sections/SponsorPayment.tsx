"use client";

import { useState, type FormEvent } from "react";
import { contactMethods, detailFields, longFields } from "@/lib/sponsorDetails";

export type PackageOption = { id: string; name: string; price: string; spots: string; payable: boolean };

type Props = {
  packages: PackageOption[];
  wallet: string;
  qrCode: string;
  /** False until the email service is set up: details then come to us by email instead of the form. */
  emailReady: boolean;
  contactEmail: string;
  /** When set, this Airtable form replaces the built-in one. */
  airtableEmbed?: string | null;
  initialPackage?: string;
};

async function post(url: string, body: Record<string, unknown>) {
  try {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = (await response.json()) as { message?: string };
    return { ok: response.ok, message: result.message ?? "Something went wrong. Try again." };
  } catch {
    return { ok: false, message: "We couldn't reach the website. Check your connection and try again." };
  }
}

// Sponsors can paste either the hash or a block explorer link that contains it.
export function extractTransactionHash(value: string) {
  return value.match(/0x[0-9a-fA-F]{64}(?![0-9a-fA-F])/)?.[0] ?? value.trim();
}

export function SponsorPayment({ packages, wallet, qrCode, emailReady, contactEmail, airtableEmbed = null, initialPackage = "" }: Props) {
  const [packageId, setPackageId] = useState(packages.some((item) => item.id === initialPackage) ? initialPackage : "");
  const [txHash, setTxHash] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const selected = packages.find((item) => item.id === packageId);

  // One form for both cases: with a transaction hash it confirms the payment, without one it sends the details.
  async function sendDetails(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    const values = Object.fromEntries(new FormData(submission.currentTarget));
    const paid = Boolean(selected?.payable && txHash.trim());
    const details = { ...values, consent: values.consent === "on", packageId, ...(paid ? { txHash: txHash.trim() } : {}) };
    setBusy(true);
    setNotice(paid ? "Checking the Base network…" : "Sending your details…");
    const result = await post(paid ? "/api/sponsor/details" : "/api/sponsor/enquiry", details);
    setBusy(false);
    setNotice(result.message);
    if (result.ok && (paid || !selected?.payable)) setDone(true);
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(wallet);
      setCopied(true);
    } catch {
      setNotice("Copying didn't work. Select the address and copy it manually.");
    }
  }

  const visiblePackages = packages.filter((item) => emailReady || airtableEmbed || item.payable);
  const packageSelect = (
    <div className="pay-packages" role="radiogroup" aria-label="Sponsorship package">
      {visiblePackages.map((item) => (
        <button key={item.id} type="button" role="radio" aria-checked={item.id === packageId} onClick={() => setPackageId(item.id)}>
          <span>{item.name}</span>
          <strong>{item.price}</strong>
          <span>{item.spots}</span>
        </button>
      ))}
    </div>
  );

  const paymentDetails = (selected ? selected.payable : Boolean(airtableEmbed)) && (
    <div className="pay-panel">
      <div>
        <h2>1. Send {selected?.price ?? "USDC"} on Base</h2>
        <p className="pay-warning"><strong>Send only USDC on the Base network.</strong> Other coins or networks can be lost for good. {selected ? <>Make sure we receive the full {selected.price}; fees must not come out of it.</> : <>Choose a package above so you send the right amount.</>} Crypto payments can’t be reversed.</p>
        <p className="pay-meta"><span>USDC</span><span>Base</span>{selected && <span>{selected.price}</span>}</p>
      </div>
      <div className="pay-receive">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pay-qr" src={qrCode} alt="QR code for the Flat Hack 605 USDC receiving address on Base" width={256} height={256} />
        <p>The QR code holds the address only. In your wallet, choose <strong>USDC</strong> and <strong>Base</strong>, then check the address matches.</p>
        <code className="pay-address">{wallet}</code>
        <button type="button" className="button button-light" onClick={copyAddress}>{copied ? "Address copied" : "Copy address"}</button>
      </div>
    </div>
  );

  function detailsSection() {
    const heading = <h2>{!selected || selected.payable ? "2. " : ""}Tell us about you</h2>;
    if (airtableEmbed) {
      return (
        <div>
          {heading}
          <p>Fill in this form so we know who you are and how to reach you. If you’ve paid, include your transaction hash or email it to {contactEmail}.</p>
          <iframe className="pay-airtable" src={airtableEmbed} title="Flat Hack 605 sponsor form" loading="lazy" />
          <a className="text-link" href={airtableEmbed.replace("/embed/", "/")} target="_blank" rel="noopener noreferrer">Open the form in a new tab ↗</a>
        </div>
      );
    }
    if (!emailReady) {
      const subject = `Sponsorship: ${selected?.name ?? ""}`;
      const body = `Package: ${selected?.name} (${selected?.price})\nYour name:\nCompany:\nWebsite:\nPreferred contact (email, X, WhatsApp or call):\nCountry:\nTransaction hash (after paying):\n`;
      return (
        <div>
          {heading}
          <p>Email us your details and, once you’ve paid, your transaction hash.</p>
          <a className="button button-dark" href={`mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}>Email your details</a>
        </div>
      );
    }
    return (
      <form onSubmit={sendDetails}>
        {heading}
        {selected?.payable && (
          <>
            <label>Transaction hash (add it after you pay)
              <input value={txHash} onChange={(change) => setTxHash(extractTransactionHash(change.target.value))} placeholder="0x… or an explorer link" autoComplete="off" spellCheck={false} />
            </label>
            <p>Confirm within 23 hours of paying. Not paid yet? Leave this empty to send your details now.</p>
          </>
        )}
        {detailFields.map((field) => (
          <label key={field.name}>{field.label}{field.required ? "" : " (optional)"}
            <input name={field.name} type={field.name === "email" ? "email" : "text"} required={field.required} maxLength={field.max} />
          </label>
        ))}
        <label>Preferred contact method
          <select name="contactMethod" required defaultValue="Email">{contactMethods.map((method) => <option key={method}>{method}</option>)}</select>
        </label>
        {longFields.map((field) => <label key={field.name}>{field.label} (optional)<textarea name={field.name} maxLength={field.max} /></label>)}
        <label className="pay-check"><input type="checkbox" name="consent" required /><span>You may contact me about this sponsorship. I’ve read the <a href="/privacy">privacy notice</a>.</span></label>
        <button className="button button-dark" disabled={busy}>{busy ? "Sending…" : selected?.payable && txHash ? "Confirm my payment and send" : "Send my details"}</button>
      </form>
    );
  }

  return (
    <section className="sponsor-pay">
      <div className="pay-choose">{packageSelect}</div>
      {(selected || airtableEmbed) && !done && (
        <>
          {paymentDetails}
          {detailsSection()}
        </>
      )}
      <p role="status">{notice}</p>
    </section>
  );
}
