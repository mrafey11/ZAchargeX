import type { Metadata } from "next";

// Replace the TODO placeholders with your real details before launch.
export const SITE = {
  name: "ZA ChargeX",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.zachargex.com",
  phone: "+92 306 5559449", // same number as WhatsApp; change if you have a separate call line
  phoneHref: "tel:+923065559449",
  whatsapp: "923065559449", // digits only, with country code
  email: "", // Add your business email here and it appears in the footer.
};

/** The only partnership the website may mention. */
export const PARTNER = {
  statement: "Authorized Partner of Omoda & Jaecoo Islamabad",
  // Official logos go here once the brands send them. Put the files in /public, then add for example:
  // { src: "/partners/omoda.svg", alt: "Omoda", width: 120, height: 32 }
  logos: [] as { src: string; alt: string; width: number; height: number }[],
};

export const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/safety", label: "Safety" },
  { href: "/service-area", label: "Service area" },
  { href: "/about", label: "About" },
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
