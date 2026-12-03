import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { event, externalHref } from "@/lib/site";

export function Registration() {
  const application = externalHref(event.applicationUrl);
  const whatsapp = externalHref(event.whatsappGroup);
  return (
    <section className="register section section-teal" id="register" aria-labelledby="register-title">
      <Reveal>
        <p className="section-kicker">ONLY FIVE APPLICATION SLOTS</p>
        <h2 id="register-title">Bring the product.<br />Find the customer.</h2>
        <div className="register-bottom">
          <p>Applications close January 2, 2027 at 11:59 PM IST. Submission does not guarantee selection; shortlisted teams interview online on January 3 or 4.</p>
          <div className="register-actions"><ButtonLink href={application} target={application ? "_blank" : undefined} rel={application ? "noopener noreferrer" : undefined} expiresAt={event.applicationDeadline} unavailableLabel="Application link coming soon">Apply to Flat Hack 605</ButtonLink>{whatsapp && <ButtonLink href={whatsapp} variant="light" target="_blank" rel="noopener noreferrer">Join the WhatsApp group</ButtonLink>}<a className="text-link" href="/apply">Preview every application question →</a></div>
        </div>
      </Reveal>
    </section>
  );
}
