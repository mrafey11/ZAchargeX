// All site copy in one place, shared by the home page and the inner pages.

export const STEPS = [
  {
    title: "Book at delivery",
    text: "Our sales executive presents the service when you collect your new EV, so charging is sorted on day one.",
    details: ["Presented at vehicle handover", "Or book online or on WhatsApp", "You get a written quote before you pay anything"],
  },
  {
    title: "Site survey",
    text: "Our electrician team visits your home and assesses the electrical load and supply capacity.",
    details: ["Electrical load and supply capacity assessed", "Existing earthing checked", "Charger position agreed with you"],
  },
  {
    title: "Written quote",
    text: "Labour, materials and any earthing or upgrades are quoted in writing before work starts. No surprises.",
    details: ["Labour, materials and cabling itemised", "Earthing or upgrades only if your home needs them", "Nothing starts without your OK"],
  },
  {
    title: "Installation",
    text: "Your charger is mounted, wired and connected with protection, with earthing checked or installed.",
    details: ["We aim to schedule within 7 days after payment", "Mounted, wired and connected with protection", "Earthing verified or installed"],
  },
  {
    title: "Test & handover",
    text: "Safety tests and commissioning, then a briefing on safe charging before you sign off.",
    details: ["Safety tests and commissioning", "Checklist signed by the lead electrician", "Safe-charging briefing, then you sign off"],
  },
] as const;

export const CHECKLIST = [
  { title: "Booking confirmed", text: "Your details and address recorded" },
  { title: "Site survey", text: "Electrical load and supply capacity assessed" },
  { title: "Written quote", text: "Labour, materials, earthing and upgrades quoted before work" },
  { title: "Earthing check", text: "Existing earthing verified, or new earthing installed" },
  { title: "Installation", text: "Charger mounted, wired and connected with protection" },
  { title: "Testing", text: "Safety tests and commissioning; checklist signed by the lead electrician" },
  { title: "Handover", text: "You're briefed on safe charging and sign off" },
  { title: "Job closed", text: "Full record of the installation kept on file" },
] as const;

export const INCLUDED = [
  "Installation labour and connection of your home charger",
  "Safety testing and commissioning",
  "Handover and briefing on safe charging",
  "Booking and scheduling handled by ZA ChargeX",
];

export const QUOTED = [
  "Site visit and electrical load assessment",
  "Materials and cabling",
  "New earthing, where your home needs it",
  "Major electrical upgrades at the property",
  "Work outside the scope agreed at the site survey",
];

export const CITIES = [
  { name: "Islamabad", text: "Homes across Islamabad with a parking space where a wall charger can be installed." },
  { name: "Rawalpindi", text: "Homes across Rawalpindi, including housing societies and private houses." },
];

export type FaqCategory = "Quotes" | "Booking" | "Coverage" | "Support";

export const FAQS: { q: string; a: string; cat: FaqCategory }[] = [
  {
    cat: "Quotes",
    q: "How do I get a quote?",
    a: "Book online or message us on WhatsApp. Our electrician visits your home for a site survey, then we send you an itemised quote in writing.",
  },
  {
    cat: "Quotes",
    q: "What does every installation include?",
    a: "Installation labour and connection of your home charger, safety testing and commissioning, a handover briefing on safe charging, and all booking and scheduling by ZA ChargeX.",
  },
  {
    cat: "Quotes",
    q: "What else could be on my quote?",
    a: "Materials and cabling, new earthing where your home needs it, and any major electrical upgrades. Each one is listed on your quote. The site visit has its own separate quote. The charger unit itself is not included.",
  },
  {
    cat: "Quotes",
    q: "Which installation packages do you offer?",
    a: "Three: Labour Only, for customers who already have the required material; Labour + Material, for homes that already have proper earthing; and Labour + Material + Earthing, for homes that also need new earthing. See the Services page to compare them. If you're not sure, choose \"Not sure, please advise me\" when you book.",
  },
  {
    cat: "Quotes",
    q: "Do I pay when I book?",
    a: "No. Booking online doesn't take any payment. You get a written quote after the site survey, and work starts only once you approve it.",
  },
  {
    cat: "Booking",
    q: "When do I book?",
    a: "Ideally when you take delivery of your new EV. Our sales executive presents the service at delivery, so charging is arranged from day one. You can also book online or on WhatsApp.",
  },
  {
    cat: "Booking",
    q: "How soon will my charger be installed?",
    a: "We aim to schedule your installation within 7 days after payment.",
  },
  {
    cat: "Booking",
    q: "What happens after I book?",
    a: "We call you to confirm your site survey. After the survey you get a written quote. Once you approve it, we schedule your installation.",
  },
  {
    cat: "Coverage",
    q: "Which areas do you cover?",
    a: "Islamabad and Rawalpindi. You need a home parking space where a wall charger can be installed.",
  },
  {
    cat: "Coverage",
    q: "Which vehicles do you install for?",
    a: "Electric and plug-in hybrid cars from Omoda, Jaecoo, BYD, Chery and AION. If your car isn't on the list, choose \"Other\" when you book and tell us the model.",
  },
  {
    cat: "Support",
    q: "Who do I contact if something goes wrong?",
    a: "ZA ChargeX is your single point of contact. We acknowledge any claim within 1 working day and route it to the installation team.",
  },
];
