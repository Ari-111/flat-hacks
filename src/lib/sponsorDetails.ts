export const contactMethods = ["Email", "X", "WhatsApp", "Phone call"] as const;

export const detailFields = [
  { name: "name", label: "Your name", max: 100, required: true },
  { name: "company", label: "Company or brand", max: 120, required: true },
  { name: "email", label: "Email", max: 200, required: true },
  { name: "website", label: "Website", max: 200, required: false },
  { name: "contactDetail", label: "X handle or phone number for your preferred method (email works too)", max: 200, required: true },
  { name: "country", label: "Country", max: 80, required: true },
] as const;

export const longFields = [
  { name: "involvement", label: "How would you like to take part? Tools, credits, mentoring, a challenge…", max: 1000 },
  { name: "message", label: "Anything else we should know?", max: 1500 },
] as const;

export type SponsorDetails = Record<(typeof detailFields)[number]["name"] | (typeof longFields)[number]["name"] | "contactMethod", string>;

export function parseDetails(body: Record<string, unknown>): { details: SponsorDetails } | { error: string } {
  const details = {} as SponsorDetails;
  for (const field of [...detailFields, ...longFields]) {
    const raw = body[field.name] ?? "";
    if (typeof raw !== "string") return { error: `Check the field: ${field.label}.` };
    // Short fields are single-line, so they cannot add fake lines to the organizer email.
    const isLong = longFields.some((item) => item.name === field.name);
    const value = (isLong ? raw : raw.replace(/\s+/g, " ")).trim();
    if (value.length > field.max) return { error: `Shorten the field: ${field.label}.` };
    if (!value && "required" in field && field.required) return { error: `Fill in the field: ${field.label}.` };
    details[field.name] = value;
  }
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(details.email)) return { error: "Enter a valid email address." };
  const method = contactMethods.find((item) => item === body.contactMethod);
  if (!method) return { error: "Choose a preferred contact method." };
  if (body.consent !== true) return { error: "Please agree to be contacted." };
  details.contactMethod = method;
  return { details };
}
