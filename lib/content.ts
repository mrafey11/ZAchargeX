// All site copy in one place, shared by the home page and the inner pages.

export const STEPS = [
  {
    title: "Book at delivery",
    text: "Our sales executive presents the service when you collect your new EV, so charging is sorted on day one.",
    details: ["Presented at vehicle handover", "Or book online or on WhatsApp", "Service charge paid once at booking"],
  },
  {
    title: "Site survey",
    text: "Our electrician team visits your home and assesses the electrical load and supply capacity.",
    details: ["Electrical load and supply capacity assessed", "Existing earthing checked", "Charger position agreed with you"],
  },
  {
    title: "Written quote",
    text: "Any materials, earthing or upgrades are quoted in writing before work starts. No surprises.",
    details: ["Materials and cabling itemised", "Earthing or upgrades only if your home needs them", "Nothing starts without your OK"],
  },
  {
    title: "Installation",
    text: "Your charger is mounted, wired and connected with protection, with earthing checked or installed.",
    details: ["We aim to schedule within 7 days of booking", "Mounted, wired and connected with protection", "Earthing verified or installed"],
  },
  {
    title: "Test & handover",
    text: "Safety tests and commissioning, then a briefing on safe charging before you sign off.",
    details: ["Safety tests and commissioning", "Checklist signed by the lead electrician", "Safe-charging briefing, then you sign off"],
  },
] as const;

export const CHECKLIST = [
  { title: "Booking confirmed", text: "Your details, address and payment recorded" },
  { title: "Site survey", text: "Electrical load and supply capacity assessed" },
  { title: "Written quote", text: "Any materials, earthing or upgrades quoted before work" },
  { title: "Earthing check", text: "Existing earthing verified, or new earthing installed" },
  { title: "Installation", text: "Charger mounted, wired and connected with protection" },
  { title: "Testing", text: "Safety tests and commissioning; checklist signed by the lead electrician" },
  { title: "Handover", text: "You're briefed on safe charging and sign off" },
  { title: "Job closed", text: "Full record of the installation kept on file" },
] as const;

export const INCLUDED = [
  "Site visit and electrical load assessment",
  "Installation labour and connection of your home charger",
  "Safety testing and commissioning",
  "Handover and briefing on safe charging",
  "Booking, scheduling and payment handled by ZA ChargeX",
];

export const QUOTED = [
  "Materials and cabling",
  "New earthing, where your home needs it",
  "Major electrical upgrades at the property",
  "Work outside the scope agreed at the site survey",
];

export const CITIES = [
  { name: "Islamabad", text: "Homes across Islamabad with a parking space where a wall charger can be installed." },
  { name: "Rawalpindi", text: "Homes across Rawalpindi, including housing societies and private houses." },
];

export type FaqCategory = "Pricing" | "Booking" | "Coverage" | "Support";

export const FAQS: { q: string; a: string; cat: FaqCategory }[] = [
  {
    cat: "Pricing",
    q: "What does the Rs. 30,000 cover?",
    a: "The site visit and load assessment, installation labour and connection of your home charger, safety testing and commissioning, a handover briefing on safe charging, and all booking and scheduling by ZA ChargeX.",
  },
  {
    cat: "Pricing",
    q: "What costs extra?",
    a: "Materials and cabling, new earthing where your home needs it, and any major electrical upgrades. These are assessed at the site survey and quoted to you in writing before any work starts.",
  },
  {
    cat: "Pricing",
    q: "How do I pay?",
    a: "The service charge is paid once at booking. Anything extra is quoted in writing after the site survey and is only charged if you approve it.",
  },
  {
    cat: "Booking",
    q: "When do I book?",
    a: "Ideally when you take delivery of your new EV. Our sales executive presents the service at delivery, so charging is arranged from day one. You can also book online or on WhatsApp.",
  },
  {
    cat: "Booking",
    q: "How soon will my charger be installed?",
    a: "We aim to schedule your installation within 7 days of booking.",
  },
  {
    cat: "Booking",
    q: "What happens after I book?",
    a: "We call you to confirm your site survey. After the survey you get a written quote for anything extra, then we schedule your installation.",
  },
  {
    cat: "Coverage",
    q: "Which areas do you cover?",
    a: "Islamabad and Rawalpindi. You need a home parking space where a wall charger can be installed.",
  },
  {
    cat: "Coverage",
    q: "Which vehicles do you install for?",
    a: "We're starting with Omoda Jaecoo EV buyers (Omoda E5 and Jaecoo J7 PHEV). Owners of other EVs and PHEVs can book too.",
  },
  {
    cat: "Support",
    q: "Who do I contact if something goes wrong?",
    a: "ZA ChargeX is your single point of contact. We acknowledge any claim within 1 working day and route it to the installation team.",
  },
];
