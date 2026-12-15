import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const routes = ["", "/how-it-works", "/pricing", "/safety", "/service-area", "/faq", "/book"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${SITE.url}${r}`,
    changeFrequency: "monthly",
    priority: r === "" ? 1 : r === "/book" ? 0.9 : 0.7,
  }));
}
