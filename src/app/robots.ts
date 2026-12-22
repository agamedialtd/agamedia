import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/**
 * Admin, the API and the internal style guide are not for crawlers. Everything
 * else is public; `/admin` is additionally gated by `proxy.ts`.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/design-system"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
