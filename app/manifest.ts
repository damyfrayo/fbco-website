import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { SITE_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} Indianapolis`,
    short_name: siteConfig.shortName,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#11103a",
    icons: [{ src: "/logo.png", sizes: "any", type: "image/png" }],
  };
}
