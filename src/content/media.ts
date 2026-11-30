import type { ServiceSlug } from "@/content/brand";
import type { Town } from "@/lib/areas";

export type Photo = {
  webp: string;
  avif: string;
  width: number;
  height: number;
  alt: string;
};

const file = (name: string, width: number, height: number, alt: string): Photo => ({
  webp: `/images/gen/${name}.webp`,
  avif: `/images/gen/${name}.avif`,
  width,
  height,
  alt,
});

export const photos = {
  home: file(
    "home-hero-chester-colonial", 1280, 720,
    "Stone farmhouse-style colonial with a white addition, charcoal shingle roof, white gutters and a split-rail fence in autumn.",
  ),
  farmhouse: file(
    "roof-replacement-stone-farmhouse", 1280, 720,
    "Two-story stone farmhouse with three dormers, a dark shingle roof and a covered front porch at sunset.",
  ),
  brickColonial: file(
    "roof-replacement-lancaster-brick-colonial", 1280, 720,
    "Brick colonial with a dark architectural shingle roof, brick chimney and white gutters in warm sun.",
  ),
  crew: file(
    "roof-replacement-harnessed-crew", 1280, 720,
    "Two roofers in harnesses tied off at the ridge install shingles on a stone house in the fall.",
  ),
  tearOff: file(
    "roof-replacement-tear-off", 1280, 720,
    "Stone colonial mid tear-off, with half the roof stripped to plywood decking and half still shingled.",
  ),
  flashing: file(
    "roof-repair-chimney-flashing", 1152, 864,
    "Brick colonial with a red brick chimney rising through a dark shingle roof with neat metal flashing at its base.",
  ),
  iceDam: file(
    "roof-repair-ice-dam", 1280, 720,
    "Ice dam and icicles along a snowy roof edge and white gutter above a brick wall.",
  ),
  storm: file(
    "storm-damage-missing-shingles", 1024, 1024,
    "Roof slope with several shingles torn off by wind, showing the underlayment beneath.",
  ),
  twins: file(
    "siding-lancaster-twins", 1280, 720,
    "Twin home with blue lap siding, white trim and a shared covered front porch.",
  ),
  splitLevel: file(
    "siding-split-level", 1280, 720,
    "Split-level house with sage green siding above a brick lower level in afternoon light.",
  ),
  vinyl: file(
    "siding-vinyl-installation", 1280, 720,
    "Installer fitting white vinyl lap siding on a two-story house wall.",
  ),
  brickRanch: file(
    "window-replacement-brick-ranch-pair", 1152, 864,
    "Pair of white double-hung windows with grilles in a red brick wall above trimmed shrubs.",
  ),
  stoneOpening: file(
    "window-replacement-stone-opening", 1152, 864,
    "White double-hung window with black shutters set in a fieldstone wall.",
  ),
  seamless: file(
    "gutter-installation-seamless", 1280, 720,
    "White seamless gutter and downspout along a shingle roof edge above gray siding.",
  ),
  guards: file(
    "gutter-guards-fall-maple", 1280, 720,
    "Mesh gutter guard along a shingle roof edge with maple leaves resting on top.",
  ),
  street: file("borough-street-mixed-homes", 1120, 630, "Tree-lined borough street of brick and stone homes with varied rooflines in autumn."),
  ladder: file("gutter-installation-worker-ladder", 1280, 720, "Installer on the ground fastening a downspout below a new white seamless gutter on a sided house."),
  overflow: file("gutter-overflow-heavy-rain", 1280, 720, "Rainwater spilling over a clogged gutter on a stone house during a downpour."),
  aerial: file("neighborhood-aerial-new-roof", 1120, 630, "Aerial view of a stone and white-sided colonial with a charcoal shingle roof among autumn trees."),
  inspection: file("roof-inspection-harnessed-roofer", 1280, 720, "Roofer in a harness tied off to a roof anchor checks a shingle roof with a tablet."),
  metal: file("roof-metal-cumberland-limestone-farmhouse", 1280, 720, "Limestone farmhouse with a dark standing-seam metal roof and a red barn in the fields behind."),
  cape: file("roof-replacement-brick-cape-cod", 1120, 630, "Brick Cape Cod with two dormers and a dark shingle roof behind a green lawn."),
  rows: file("roof-replacement-harrisburg-brick-rowhomes", 1280, 720, "Row of attached brick rowhomes with bracketed cornices and front stoops along a tree-lined street."),
  suburban: file("roof-replacement-suburban-colonial", 1280, 720, "Two-story suburban colonial with a brick front, attached garage and shingle roof."),
  ranch: file("roof-replacement-york-brick-ranch", 1280, 720, "Long brick ranch house with a low shingle roof and a covered front porch."),
  winter: file("roof-winter-farmhouse-snow", 1280, 720, "Stone farmhouse with a snow-covered roof edge, white gutter and covered porch in winter."),
  victorian: file("siding-victorian-borough-home", 1200, 675, "Victorian house with gray siding, a turret and a wraparound porch in autumn."),
  tarp: file("storm-damage-emergency-tarp", 1280, 720, "Blue emergency tarp held by wood battens over a storm-damaged roof slope."),
  tree: file("storm-damage-tree-on-roof", 1280, 720, "Fallen tree limb resting on a damaged shingle roof of a brick colonial after a storm."),
  twinWindows: file("window-siding-brick-twin", 1280, 720, "Brick home with blue siding on the upper story and white double-hung windows."),
} as const;

export const servicePhoto: Record<ServiceSlug, Photo> = {
  roofing: photos.brickColonial,
  "roof-repair": photos.flashing,
  siding: photos.twins,
  windows: photos.stoneOpening,
  gutters: photos.seamless,
  "gutter-guards": photos.guards,
};

export const serviceGallery: Record<ServiceSlug, Photo[]> = {
  roofing: [photos.tearOff, photos.crew, photos.storm],
  "roof-repair": [photos.storm, photos.iceDam],
  siding: [photos.vinyl, photos.splitLevel],
  windows: [photos.brickRanch, photos.home],
  gutters: [photos.guards, photos.iceDam],
  "gutter-guards": [photos.seamless, photos.home],
};

export const countyPhoto: Record<Town["county"], Photo> = {
  lancaster: photos.brickColonial,
  chester: photos.home,
  delaware: photos.twins,
  york: photos.splitLevel,
  cumberland: photos.farmhouse,
  dauphin: photos.rows,
};

const boroughPhotos = [photos.rows, photos.victorian, photos.street, photos.twinWindows, photos.cape];
const townshipPhotos = [photos.metal, photos.ranch, photos.winter, photos.suburban, photos.aerial];

const localServicePhotos: Record<ServiceSlug, Photo[]> = {
  roofing: [photos.brickColonial, photos.inspection, photos.crew, photos.tearOff, photos.aerial],
  "roof-repair": [photos.flashing, photos.tree, photos.tarp, photos.storm, photos.iceDam],
  siding: [photos.twins, photos.vinyl, photos.victorian, photos.splitLevel, photos.twinWindows],
  windows: [photos.stoneOpening, photos.brickRanch, photos.twinWindows, photos.cape, photos.ranch],
  gutters: [photos.seamless, photos.overflow, photos.ladder, photos.winter, photos.iceDam],
  "gutter-guards": [photos.guards, photos.ladder, photos.overflow, photos.seamless, photos.winter],
};

export function townPhotos(town: Town, service?: ServiceSlug): Photo[] {
  const residential = town.kind === "township" ? townshipPhotos : boroughPhotos;
  const pool = service ? localServicePhotos[service] : residential;
  const keyword = service ? serviceKeyword[service].h1.toLowerCase() : "roofing and exterior work";
  const selection = [0, 1, 2].map((offset) => pool[(town.photoIndex + offset) % pool.length]);
  return selection.map((photo) => ({
    ...photo,
    alt: `${photo.alt.split(". ")[0].replace(/\.$/, "")}. Illustrative example for ${keyword} in ${town.name}.`,
  }));
}

/** Short card copy for service tiles (outside the unique-content article). */
export const serviceBlurb: Record<ServiceSlug, string> = {
  roofing: "Full tear-off and new roof: decking, flashing, edge metal, and attic ventilation in one written scope.",
  "roof-repair": "Leaks, lifted shingles, failed boots, and wind damage fixed without selling a whole new roof.",
  siding: "Vinyl and other lap siding replaced wall by wall, with trim and wrap called out in writing.",
  windows: "Replacement windows for wood sash, older vinyl, and full-frame openings, counted one by one.",
  gutters: "Gutters, hangers, and downspouts sized so roof water leaves the house instead of the wall.",
  "gutter-guards": "Gutter guards matched to the trees over your roof, not a one-size cover.",
};

/** Keyword variations people use, for titles and H1 support lines. */
export const serviceKeyword: Record<ServiceSlug, { h1: string; variation: string }> = {
  roofing: { h1: "Roofing", variation: "Roof Replacement & Roofers" },
  "roof-repair": { h1: "Roof Repair", variation: "Roof Leak Repair" },
  siding: { h1: "Siding", variation: "Vinyl Siding Replacement" },
  windows: { h1: "Window Replacement", variation: "Replacement Windows" },
  gutters: { h1: "Gutters", variation: "Gutter Installation & Replacement" },
  "gutter-guards": { h1: "Gutter Guards", variation: "Gutter Covers" },
};
