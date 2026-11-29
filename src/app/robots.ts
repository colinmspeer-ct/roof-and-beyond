import type { MetadataRoute } from "next";
import { brand } from "@/content/brand";

export const dynamic = "force-static";

const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: "/" as const })),
      { userAgent: "*", allow: "/" },
    ],
    sitemap: `${brand.url}/sitemap.xml`,
    host: brand.url,
  };
}
