import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogServices } from "@/components/blog-services";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PlainHero } from "@/components/plain-hero";
import { brand, socialImage } from "@/content/brand";
import {
  blogAlternates, blogCrumbs, blogPath, formatBlogDate, postPath, renderablePosts,
} from "@/lib/blog";
import { breadcrumbNode, companyNode } from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return renderablePosts().map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getPost({ params }: Props) {
  const { slug } = await params;
  const post = renderablePosts().find((entry) => entry.slug === slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await getPost(props);
  const path = postPath(post.slug);
  return {
    title: post.title,
    description: post.description,
    alternates: blogAlternates(path),
    robots: post.draft || post.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      url: path,
      title: post.title,
      description: post.description,
      siteName: brand.dba,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author ?? brand.dba],
      tags: [post.keyword],
      images: post.image ? [{ url: post.image, alt: post.imageAlt }] : [socialImage],
    },
  };
}

export default async function BlogPostPage(props: Props) {
  const post = await getPost(props);
  const path = postPath(post.slug);
  const url = `${brand.url}${path}`;
  const crumbs = [...blogCrumbs, { name: post.title, path }];
  const company = companyNode();
  const publisher = { "@id": company["@id"] };

  return (
    <main>
      <JsonLd data={breadcrumbNode(crumbs)} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { ...company, "@type": [...company["@type"], "Organization"] },
          {
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            url,
            mainEntityOfPage: url,
            headline: post.title,
            description: post.description,
            keywords: post.keyword,
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            author: post.author ? { "@type": "Person", name: post.author } : publisher,
            publisher,
            isPartOf: { "@type": "Blog", url: `${brand.url}${blogPath}` },
            image: post.image ? new URL(post.image, brand.url).href : undefined,
          },
        ],
      }} />
      <PlainHero crumbs={crumbs} title={post.title}>
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
          <span>By {post.author ?? brand.dba}</span>
          <span>Published <time dateTime={post.date}>{formatBlogDate(post.date)}</time></span>
          {post.updated ? (
            <span>Updated <time dateTime={post.updated}>{formatBlogDate(post.updated)}</time></span>
          ) : null}
        </p>
      </PlainHero>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 lg:grid-cols-[2fr_1fr] lg:items-start lg:py-16">
        <div>
          <article data-unique={!post.draft && !post.noindex ? "true" : undefined} className="space-y-6">
            {post.image ? (
              // Post images may have different aspect ratios and are served as static assets.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.image} alt={post.imageAlt} className="h-auto w-full rounded-2xl" />
            ) : null}
            {post.body.map(({ heading, paragraphs }, sectionIndex) => (
              <div key={sectionIndex} className="space-y-4">
                {heading ? <h2 className="text-2xl text-navy">{heading}</h2> : null}
                {paragraphs.map((paragraph, index) => (
                  <p key={index} className="leading-8 text-muted">{paragraph}</p>
                ))}
              </div>
            ))}
          </article>
          <Link href={blogPath} className="mt-8 inline-flex min-h-11 items-center font-semibold text-navy underline underline-offset-4 hover:text-rust">
            Back to the blog
          </Link>
        </div>
        <BlogServices title="Related services" paths={post.relatedServices} />
      </div>
      <PageCta />
    </main>
  );
}
