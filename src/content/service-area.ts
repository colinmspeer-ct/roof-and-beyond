/**
 * Advertised Pennsylvania service area, in the order requested
 * (partner notes, Dec 4, 2026). Counties with existing town
 * pages keep a slug; Adams, Franklin, and Lebanon are listed
 * only. Chester and Delaware county/town pages stay published
 * so existing URLs do not 404, but they are not in this list.
 */
export const serviceAreaCounties = [
  {
    name: "Adams County",
    short: "Adams",
    slug: null,
    tagline: "Named in our Pennsylvania service area. Town pages are not published yet.",
  },
  {
    name: "Cumberland County",
    short: "Cumberland",
    slug: "cumberland-county-pennsylvania",
    key: "cumberland",
    tagline: "West Shore boroughs, Carlisle, and townships across the Cumberland Valley.",
  },
  {
    name: "Franklin County",
    short: "Franklin",
    slug: null,
    tagline: "Named in our Pennsylvania service area. Town pages are not published yet.",
  },
  {
    name: "York County",
    short: "York",
    slug: "york-county-pennsylvania",
    key: "york",
    tagline: "The city, its ring of townships, and the boroughs out toward the river.",
  },
  {
    name: "Dauphin County",
    short: "Dauphin",
    slug: "dauphin-county-pennsylvania",
    key: "dauphin",
    tagline: "Harrisburg, Hershey, and boroughs up the Susquehanna.",
  },
  {
    name: "Lancaster County",
    short: "Lancaster",
    slug: "lancaster-county-pennsylvania",
    key: "lancaster",
    tagline: "Brick city rows, river boroughs, and long farmhouse roofs out in the valleys.",
  },
  {
    name: "Lebanon County",
    short: "Lebanon",
    slug: null,
    tagline: "Named in our Pennsylvania service area. Town pages are not published yet.",
  },
] as const;

export type ServiceAreaCounty = (typeof serviceAreaCounties)[number];

/** Title-case "Counties" for headings and titles. */
export const serviceAreaList =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster, and Lebanon Counties";

/** Sentence-case "counties" for body copy. */
export const serviceAreaListLower =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster, and Lebanon counties";

/** Ampersand form used in compact titles. */
export const serviceAreaTitleList =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster & Lebanon Counties, PA";

export const serviceAreaMetaList =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster, or Lebanon County, PA";

export const servicesOffered =
  "roofing, siding, windows and doors, gutters, and gutter protection";

export const servicesOfferedCaps =
  "Roofing, siding, windows and doors, gutters, and gutter protection";
