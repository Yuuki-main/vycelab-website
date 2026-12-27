import type { Metadata } from "next";
import { site } from "./site";

const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: "Vyce Lab: websites people remember, systems that run the business" };

/** Title, description, canonical and share tags for one page. Leave title out for the homepage. */
export function pageMeta({ path, title, description = site.description, index = true }: { path: string; title?: string; description?: string; index?: boolean }): Metadata {
  const full = title ? `${title} | ${site.name}` : site.title;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, title: full, description, url: path, images: [shareImage] },
    twitter: { card: "summary_large_image", title: full, description, images: [shareImage] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** Breadcrumb data for search engines. */
export function breadcrumb(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
    ],
  };
}
