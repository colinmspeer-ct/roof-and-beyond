import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { brand, serviceOrder } from "@/content/brand";
import { servicePages } from "@/content/service-pages";

export const blogPath = "/blog/";
export const rssUrl = `${brand.url}${blogPath}rss.xml`;
export const blogTitle = "Pennsylvania home exterior blog";
export const blogDescription =
  "Explore roofing, roof repair, siding, window, and gutter topics for Pennsylvania homeowners in the Roof & Beyond Home Solutions service area.";
export const blogCrumbs = [
  { name: "Home", path: "/" },
  { name: "Blog", path: blogPath },
];

export const blogServices = serviceOrder.map((slug) => ({
  path: `/exterior/${slug}/` as const,
  label: servicePages[slug].label,
}));
type ServicePath = (typeof blogServices)[number]["path"];

type BlogPost = {
  title: string;
  description: string;
  slug: string;
  date: string;
  updated?: string;
  author?: string;
  excerpt: string;
  keyword: string;
  relatedServices: ServicePath[];
  image?: string;
  imageAlt?: string;
  draft: boolean;
  noindex: boolean;
  body: { heading?: string; paragraphs: string[] }[];
};

const directory = join(process.cwd(), "src/content/blog");
const placeholderSlug = "sample-draft-post";

function isDate(value: string) {
  const date = new Date(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function readPosts(): BlogPost[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const post = JSON.parse(readFileSync(join(directory, file), "utf8")) as BlogPost;
      if (
        ![post.title, post.description, post.excerpt, post.keyword, post.slug].every(isText) ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) ||
        file !== `${post.slug}.json` ||
        !isDate(post.date) ||
        (post.updated !== undefined && (!isDate(post.updated) || post.updated < post.date)) ||
        typeof post.draft !== "boolean" ||
        typeof post.noindex !== "boolean" ||
        (post.slug === placeholderSlug && (!post.draft || !post.noindex)) ||
        !Array.isArray(post.relatedServices) ||
        !post.relatedServices.length ||
        !post.relatedServices.every((path) => blogServices.some((service) => service.path === path)) ||
        new Set(post.relatedServices).size !== post.relatedServices.length ||
        (post.author !== undefined && !isText(post.author)) ||
        (post.image !== undefined && (!/^\/(?!\/)/.test(post.image) || !isText(post.imageAlt)))
      ) {
        throw new Error(`Invalid blog metadata in ${file}`);
      }
      return post;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function publishedPosts() {
  return readPosts().filter((post) => !post.draft && !post.noindex);
}

export function renderablePosts() {
  const posts = readPosts();
  if (process.env.NODE_ENV === "development") return posts;
  const nonDrafts = posts.filter((post) => !post.draft);
  return nonDrafts.length ? nonDrafts : posts.filter((post) => post.slug === placeholderSlug);
}

export function postPath(slug: string) {
  return `${blogPath}${slug}/`;
}

export function blogAlternates(path: string) {
  return { canonical: path, types: { "application/rss+xml": rssUrl } };
}

export function formatBlogDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value));
}
