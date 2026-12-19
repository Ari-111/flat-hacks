export const navigation = [
  { href: "#challenge", label: "Challenge" },
  { href: "#film", label: "Film" },
  { href: "#apply", label: "Apply" },
  { href: "#timeline", label: "Timeline" },
  { href: "#sponsors", label: "Sponsors" },
  { href: "#faq", label: "FAQ" },
] as const;

export const launchFilm = {
  id: "Gdtd_idlfUI",
  title: "Flat Hack: first team to $100 wins the GPU",
} as const;

export const socialReels = [
  { id: "g2PsBYfdgNI", title: "The countdown to Flat Hack is on" },
  { id: "mjytR9t3te4", title: "Make your first internet dollar" },
  { id: "avLNgKNKZPE", title: "The flat is ready" },
  { id: "9HoCjUvTtbc", title: "33 days left" },
  { id: "D7oX0ThRiQk", title: "36 days left" },
  { id: "qgnMyTglRhg", title: "Make your first internet dollar" },
] as const;

export const challengeSteps = [
  { number: "01", title: "Build", prompt: "Ship a real software or digital product within the 36-hour competition window.", copy: "Start from a new idea, an unfinished prototype, or a deployed product that has never generated revenue." },
  { number: "02", title: "Launch", prompt: "Put the product in front of real customers instead of waiting for a judging room.", copy: "Deploy it, explain the problem clearly, integrate the approved payment flow, and start acquiring customers." },
  { number: "03", title: "Sell", prompt: "Earn legitimate product revenue from people who are not members of your own team.", copy: "Only eligible sales completed during the official event window count toward the competition total." },
  { number: "04", title: "Verify", prompt: "The first team to reach $100 in verified eligible revenue wins the GPU.", copy: "Refunded, reversed, circular, manipulated, or self-funded transactions do not qualify." },
] as const;

export const selectionSteps = [
  ["Applications", "Teams submit evidence of previous work, product readiness, and a credible path to the first three customers."],
  ["Shortlisting", "Organizers review technical experience, execution capability, monetization strategy, and commitment."],
  ["Online interviews", "Shortlisted teams join a 15–20 minute interview on January 3 or 4. Both teammates should attend."],
  ["Six teams", "Five teams are selected from applications and one organizer wildcard completes the room."],
  ["Confirmation", "Every selected participant accepts the final rules, filming terms, safety guidance, and payment process."],
] as const;

export const timeline = [
  ["Jan 2 · 11:59 PM", "Applications close. Submission is an application, not automatic registration."],
  ["Jan 3–4", "Shortlisted teams attend online interviews with both teammates present."],
  ["Jan 5", "Final selection, rules acknowledgment, and technical onboarding."],
  ["Jan 9 · 10:00 AM", "The 36-hour build, launch, sales, and livestream window begins."],
  ["Jan 10 · 10:00 PM", "Products, demos, revenue summaries, and final submissions are due."],
] as const;

export const deliverables = [
  ["Live product", "A deployed, accessible, functioning software or digital product."],
  ["Validated payment flow", "An approved purchase path tested during the event."],
  ["Product demo", "A self-recorded walkthrough of the problem, product, customer, and purchase experience."],
  ["Final submission", "The live link, demo link, project details, and qualifying revenue summary."],
] as const;

export const sponsorReach = [
  ["1.2M+ Instagram reach", "Help more people discover your brand through our Instagram audience and event content."],
  ["36-hour livestream", "We are livestreaming the event, so your brand appears inside a continuous build, launch, and sales story."],
  ["Videos throughout", "Lots of videos will be made during the event as teams build, launch, and sell."],
] as const;

// Open to sponsors outside India. `usd` is the minimum USDC the payment check accepts.
export const internationalSponsorships = [
  { id: "title", name: "Title partner", price: "$1,000", usd: 1000, spots: "1 spot", benefits: "“Presented by” credit, branding throughout the event, a dedicated reel, opening and closing segments, and your own sponsor challenge." },
  { id: "gold", name: "Gold partner", price: "$500", usd: 500, spots: "2 spots", benefits: "Your logo on the livestream, a product segment, a dedicated reel, and a mentor session with teams." },
  { id: "community", name: "Community partner", price: "$200", usd: 200, spots: "4 spots", benefits: "Your logo on this website, livestream mentions, and a social post." },
] as const;

export const productPartner = ["Product partner", "Credits or tools", "Teams use your product during the event, with credit when they do."] as const;

export const indiaSponsorships = [
  ["Lead partner", "₹12,000", "Full-stream mention, a dedicated Instagram reel, and an Instagram post feature."],
  ["Partner", "₹8,000", "Mid-stream mentions and an Instagram post feature."],
  ["Supporter", "₹4,000", "Mid-stream mentions and name credit in our post."],
  ["Food partner", "₹5,000", "A livestream mention and an Instagram reel."],
  ["Media partner", "Custom / in-kind", "Support livestream production or distribution, with media-partner credit during the broadcast and selected social content."],
] as const;

export const applicationSections = [
  { title: "Team information", questions: ["What is your team name?", "What are the full names and ages of both team members?", "What is the team leader’s email address and WhatsApp number?", "Which city are you applying from?", "Share both members’ GitHub, LinkedIn, portfolio, or previous project links."] },
  { title: "Experience", questions: ["What is the most technically challenging product you have built? Explain your contribution and share evidence.", "Have you launched a product for real users or generated revenue from one?", "What are the primary technical and business skills of each team member?"] },
  { title: "Product and execution", questions: ["What software or digital product are you planning to build, complete, or monetize?", "What is its current stage: new build, prototype, working MVP, or deployed but not monetized?", "Who are your target customers, and what problem does the product solve?", "How will you acquire your first three paying customers during the event?", "What is your execution plan, and what will each teammate own?"] },
  { title: "Commitment", questions: ["Can both members attend from January 9 at 10 AM until January 10 at 10 PM?", "Can your team deliver a deployed product, validated payment flow, and self-recorded demo?", "Do you agree to the competition, livestream, payment-verification, and participation guidelines?"] },
] as const;

export const faqs = [
  ["Who can apply?", "Experienced builders aged 18 or older may apply in two-person teams. There are no college, employment, or institution restrictions."],
  ["Can we bring an existing product?", "Yes. An unfinished MVP, prototype, or deployed product is eligible if it has not previously generated revenue. Only new eligible sales during the event count."],
  ["What can we build?", "SaaS products, AI applications, software tools, mobile or web applications, developer tools, and other legitimate software-based digital products."],
  ["Do sales from friends count?", "A genuine customer purchase may qualify regardless of personal connection, but self-payments, fake transactions, circular payments, refunds, and manipulation never count."],
  ["How are payments verified?", "Organizers intend to provide identifiable temporary Razorpay payment links, subject to provider approval. Final settlement, refund, and exchange-rate rules will be published before the event."],
  ["What exactly does the winner receive?", "The first team to reach $100 in verified eligible revenue receives one GPU in total, stated by organizers at ₹80,000. The model, condition, transfer, and tax terms are still to be disclosed."],
  ["What happens if nobody reaches $100?", "There is no fallback winner. The GPU remains with the organizers, even if one team has the highest revenue below the target."],
  ["Where is Flat 605?", "The event is in person inside Flat 605. The full address and arrival instructions are shared only with selected teams."],
  ["Do participants need to stay awake on camera for 36 hours?", "No. Teams may take appropriate rest breaks. The continuous stream does not require every participant to remain awake or visible throughout."],
] as const;
