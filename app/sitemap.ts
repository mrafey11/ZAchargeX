import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const routes = ["", "/services", "/how-it-works", "/safety", "/service-area", "/about", "/faq", "/book"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${SITE.url}${r}`,
    changeFrequency: "monthly",
    priority: r === "" ? 1 : r === "/book" ? 0.9 : 0.7,
  }));
}
