export const serviceAreaCounties = [
  {
    name: "Adams County",
    short: "Adams",
    slug: "adams-county-pennsylvania",
    key: "adams",
    tagline: "Gettysburg, Hanover-area, and Adams County homes — free on-site estimates 7 days a week.",
  },
  {
    name: "Cumberland County",
    short: "Cumberland",
    slug: "cumberland-county-pennsylvania",
    key: "cumberland",
    tagline: "Mechanicsburg, Carlisle, Camp Hill, and townships across the Cumberland Valley.",
  },
  {
    name: "Franklin County",
    short: "Franklin",
    slug: "franklin-county-pennsylvania",
    key: "franklin",
    tagline: "Chambersburg, Waynesboro, and Franklin County homes — free on-site estimates 7 days a week.",
  },
  {
    name: "York County",
    short: "York",
    slug: "york-county-pennsylvania",
    key: "york",
    tagline: "York, Hanover, Dover, Red Lion, and boroughs across the Susquehanna ridge.",
  },
  {
    name: "Dauphin County",
    short: "Dauphin",
    slug: "dauphin-county-pennsylvania",
    key: "dauphin",
    tagline: "Harrisburg, Hershey, Hummelstown, and communities along the Susquehanna.",
  },
  {
    name: "Lancaster County",
    short: "Lancaster",
    slug: "lancaster-county-pennsylvania",
    key: "lancaster",
    tagline: "Lancaster, Lititz, Ephrata, Manheim, and classic brick & farmhouse roofs across the county.",
  },
  {
    name: "Lebanon County",
    short: "Lebanon",
    slug: "lebanon-county-pennsylvania",
    key: "lebanon",
    tagline: "Lebanon, Palmyra, Annville, and Lebanon County homes — free on-site estimates 7 days a week.",
  },
] as const;

export type ServiceAreaCounty = (typeof serviceAreaCounties)[number];

export const serviceAreaList =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster, and Lebanon Counties";

export const serviceAreaListLower =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster, and Lebanon counties";

export const serviceAreaShort =
  "Adams, Cumberland, Franklin, York, Dauphin, Lancaster & Lebanon Counties";

export const servicesOffered =
  "roof replacement, gutter protection, seamless gutters, ProVia replacement windows, and ProVia siding";

export const serviceAreaTitleList = "Adams, Cumberland, Franklin, York, Dauphin, Lancaster & Lebanon Counties, PA";

export const servicesOfferedCaps =
  "Roof replacement, gutter protection, seamless gutters, ProVia replacement windows, and ProVia siding";
