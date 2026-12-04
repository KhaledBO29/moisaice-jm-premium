import type { MetadataRoute } from "next";
import { indexingApproved } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return indexingApproved()
    ? {
        rules: {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/api", "/bag", "/wishlist"],
        },
        sitemap: process.env.SITE_URL + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
