import type { Metadata } from "next";
import Link from "next/link";
import { BlogServices } from "@/components/blog-services";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PlainHero } from "@/components/plain-hero";
import { brand, socialImage } from "@/content/brand";
import {
  blogAlternates, blogCrumbs, blogDescription, blogPath, blogTitle,
  formatBlogDate, postPath, publishedPosts,
} from "@/lib/blog";
import { breadcrumbNode } from "@/lib/schema";

export const metadata: Metadata = {
  title: blogTitle,
  description: blogDescription,
  alternates: blogAlternates(blogPath),
  openGraph: {
    type: "website",
    url: blogPath,
    title: blogTitle,
    description: blogDescription,
    siteName: brand.dba,
    images: [socialImage],
  },
};

export default function BlogPage() {
  const posts = publishedPosts();

  return (
    <main>
      <JsonLd data={breadcrumbNode(blogCrumbs)} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": ["Blog", "CollectionPage"],
        url: `${brand.url}${blogPath}`,
        name: blogTitle,
        description: blogDescription,
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: `${brand.url}${postPath(post.slug)}`,
        })),
      }} />
      <PlainHero
        crumbs={blogCrumbs}
        title={blogTitle}
        sub="Find articles about caring for your roof, siding, windows, and gutters and planning exterior projects for your Pennsylvania home."
      />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-[2fr_1fr] lg:items-start lg:py-16">
        <section>
          <h2 className="text-2xl text-navy">Latest posts</h2>
          {posts.length ? (
            <ul className="mt-5 grid gap-4">
              {posts.map((post) => (
                <li key={post.slug} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                  <h3 className="text-xl text-navy">
                    <Link href={postPath(post.slug)} className="underline-offset-4 hover:text-rust hover:underline">
                      {post.title}
                    </Link>
                  </h3>
                  <time dateTime={post.date} className="mt-2 block text-sm text-muted">{formatBlogDate(post.date)}</time>
                  <p className="mt-3 leading-7 text-muted">{post.excerpt}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl border border-line bg-white p-6 shadow-card">
              <p className="font-semibold text-navy">No posts yet.</p>
              <p className="mt-2 text-muted">In the meantime, explore our exterior services.</p>
            </div>
          )}
        </section>
        <BlogServices title="Our services" />
      </div>
      <PageCta />
    </main>
  );
}
