import type { Metadata } from "next";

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

const OG_IMAGE = { url: "/logo.jpeg", width: 1280, height: 440, alt: SITE.name };

/**
 * Per-page metadata. Next merges metadata shallowly, so each page sets its own
 * canonical URL and Open Graph block (otherwise every page would inherit "/" from the layout).
 */
export function pageMetadata({ path, title, description }: { path: string; title?: string; description: string }): Metadata {
  const fullTitle = title ? `${title} | ${SITE.name}` : undefined;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: SITE.name,
      url: path,
      ...(fullTitle ? { title: fullTitle } : {}),
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", ...(fullTitle ? { title: fullTitle } : {}), description, images: [OG_IMAGE.url] },
  };
}
