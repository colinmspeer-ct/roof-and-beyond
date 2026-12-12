import { brand } from "@/content/brand";
import { blogDescription, blogPath, blogTitle, postPath, publishedPosts, rssUrl } from "@/lib/blog";

export const dynamic = "force-static";

function xmlText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function GET() {
  const items = publishedPosts().map((post) => {
    const url = xmlText(`${brand.url}${postPath(post.slug)}`);
    return `    <item>
      <title>${xmlText(post.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${xmlText(post.excerpt)}</description>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlText(`${blogTitle} | ${brand.dba}`)}</title>
    <link>${brand.url}${blogPath}</link>
    <description>${xmlText(blogDescription)}</description>
    <language>en-us</language>
    <atom:link href="${rssUrl}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
