import type { MetadataRoute } from "next";
import { pages, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...pages.map((p) => p.href), "/contact"];
  return paths.map((p) => ({ url: `${site.url}${p}` }));
}
