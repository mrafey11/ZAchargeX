// Replace the TODO placeholders with your real details before launch.
export const SITE = {
  name: "ZA ChargeX",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://zachargex.pk", // TODO: real domain
  phone: "+92 306 5559449", // same number as WhatsApp; change if you have a separate call line
  phoneHref: "tel:+923065559449",
  whatsapp: "923065559449", // digits only, with country code
  email: "hello@zachargex.pk", // TODO: real email
  price: "Rs. 30,000",
  priceValue: 30000,
  marketPrice: "Rs. 80,000",
};

export const NAV_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/safety", label: "Safety" },
  { href: "/service-area", label: "Service area" },
  { href: "/faq", label: "FAQ" },
];

export const whatsappLink = (text = "Hi ZA ChargeX, I'd like to book a home EV charger installation.") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
