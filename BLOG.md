# Blog posts

Add one JSON file per post in `src/content/blog/`. Name it `<slug>.json` using lowercase letters, digits, and hyphens. The site discovers the files automatically.

| Field | What to enter |
| --- | --- |
| `title` | Post headline |
| `description` | Unique search description, about 124–155 characters, ending with a period, question mark, or exclamation point |
| `slug` | Filename stem and final segment of the post URL |
| `date`, `updated` | Actual publication date and optional revision date, both in `YYYY-MM-DD` format |
| `author` | Optional name of the actual writer. Defaults to Roof & Beyond Home Solutions |
| `excerpt` | Short summary for the index and RSS |
| `keyword` | Primary topic |
| `relatedServices` | One or more distinct paths. Use `/exterior/roofing/`, `/exterior/roof-repair/`, `/exterior/siding/`, `/exterior/windows/`, `/exterior/gutters/`, or `/exterior/gutter-guards/` |
| `image`, `imageAlt` | Optional original image. Place it in `public/`, use a root-relative URL, and include descriptive alt text |
| `draft`, `noindex` | Explicit JSON booleans controlling visibility |
| `body` | Array of objects with optional `heading` and a `paragraphs` array of plain-text strings. Published posts go through the site's duplicate-content check, which requires at least 80 words of article text |

Use `sample-draft-post.json` as a format reference. Run `npm run dev` and visit `http://localhost:4177/blog/<slug>/` to preview any draft directly. Set both flags to `false` to list a post on the index, in both sitemaps, and in RSS. A non-draft post with `noindex: true` is exported at its direct URL with `noindex, nofollow` and omitted from those listings.

Production exports omit drafts. When there are no non-draft posts, the static exporter requires one route parameter and uses the reserved `sample-draft-post` at its direct URL with `noindex, nofollow`. Keep that file for empty builds.

Run `npm run build` and then `npm run lint`. To preview the export, run `python3 -m http.server 4177 --directory out` and open `http://localhost:4177/blog/` or `http://localhost:4177/blog/rss.xml`.
