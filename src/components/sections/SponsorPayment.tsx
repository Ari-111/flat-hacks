"use client";

import { useState, type FormEvent } from "react";
import { contactMethods, detailFields, longFields } from "@/lib/sponsorDetails";

type PackageOption = { id: string; name: string; price: string };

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

export function SponsorPayment({ packages, wallet, qrCode, initialPackage = "" }: { packages: PackageOption[]; wallet: string; qrCode: string; initialPackage?: string }) {
  const [packageId, setPackageId] = useState(packages.some((item) => item.id === initialPackage) ? initialPackage : "");
  const [txHash, setTxHash] = useState("");
  const [step, setStep] = useState<"pay" | "details" | "done">("pay");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const selected = packages.find((item) => item.id === packageId);

  async function confirmPayment(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    setBusy(true);
    setNotice("Checking the Base network…");
    const result = await post("/api/sponsor/verify", { packageId, txHash: txHash.trim() });
    setBusy(false);
    setNotice(result.message);
    if (result.ok) setStep("details");
  }

  async function sendDetails(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    const values = Object.fromEntries(new FormData(submission.currentTarget));
    setBusy(true);
    setNotice("Sending your details…");
    const result = await post("/api/sponsor/details", { ...values, consent: values.consent === "on", packageId, txHash: txHash.trim() });
    setBusy(false);
    setNotice(result.message);
    if (result.ok) setStep("done");
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(wallet);
      setCopied(true);
    } catch {
      setNotice("Copying didn't work. Select the address and copy it manually.");
    }
  }

  return (
    <section className="sponsor-pay">
      {step === "pay" && (
        <form onSubmit={confirmPayment}>
          <label>Sponsorship package
            <select value={packageId} onChange={(change) => setPackageId(change.target.value)} required>
              <option value="">Choose a package</option>
              {packages.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.price})</option>)}
            </select>
          </label>
          {selected && (
            <>
              <div>
                <h2>Send {selected.price} in USDC</h2>
                <p className="pay-warning"><strong>Send only USDC on the Base network.</strong> Other coins or networks can be lost for good. Make sure we receive the full {selected.price}; fees must not come out of it. Crypto payments can’t be reversed.</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="pay-qr" src={qrCode} alt="QR code for the Flat Hack 605 USDC receiving address on Base" width={256} height={256} />
                <p>The QR code holds the address only, so choose <strong>USDC</strong> and <strong>Base</strong> in your wallet. Check that the address matches before you send.</p>
                <code className="pay-address">{wallet}</code>
                <button type="button" className="button button-light" onClick={copyAddress}>{copied ? "Address copied" : "Copy address"}</button>
              </div>
              <label>Transaction hash, from your wallet after you send
                <input value={txHash} onChange={(change) => setTxHash(extractTransactionHash(change.target.value))} required placeholder="0x… or an explorer link" autoComplete="off" spellCheck={false} />
              </label>
              <p>Confirm within 23 hours of paying. Keep your transaction hash.</p>
              <button className="button button-dark" disabled={busy}>{busy ? "Checking…" : "Confirm my payment"}</button>
            </>
          )}
        </form>
      )}
      {step === "details" && (
        <form onSubmit={sendDetails}>
          <h2>Payment found. Tell us about you.</h2>
          <p>Submit this form so we know who paid. Your confirmation email is sent after you submit it.</p>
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
          <button className="button button-dark" disabled={busy}>{busy ? "Sending…" : "Send my details"}</button>
        </form>
      )}
      <p role="status">{notice}</p>
    </section>
  );
}
