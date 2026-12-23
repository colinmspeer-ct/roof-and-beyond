import type { ServiceSlug } from "@/content/brand";
import type { Town } from "@/lib/areas";

export type Photo = {
  webp: string;
  avif?: string;
  width: number;
  height: number;
  alt: string;
};

const genFile = (name: string, width: number, height: number, alt: string): Photo => ({
  webp: `/images/gen/${name}.webp`,
  avif: `/images/gen/${name}.avif`,
  width,
  height,
  alt,
});

const productFile = (name: string, width: number, height: number, alt: string): Photo => ({
  webp: `/images/products/${name}.webp`,
  width,
  height,
  alt,
});

export const productPhotos = {
  roofingHero: productFile(
    "roofing-hero", 1280, 720,
    "Central Pennsylvania two-story colonial home with a newly installed dark charcoal architectural shingle roof, clean ridge vent, and white seamless gutters.",
  ),
  roofingShingleCloseup: productFile(
    "roofing-shingle-closeup", 1152, 864,
    "Close-up of newly installed dimensional architectural asphalt shingles in charcoal gray showing deep shadow lines and clean granule texture.",
  ),
  roofingMetal: productFile(
    "roofing-metal", 1152, 864,
    "Pennsylvania farmhouse with a matte charcoal standing-seam metal roof and crisp vertical seams.",
  ),
  roofingCraftsmanship: productFile(
    "roofing-craftsmanship", 1280, 720,
    "Roof edge craftsmanship showing aluminum drip edge, valley flashing, and architectural shingle starter course along a clean white fascia.",
  ),
  gutterProtectionHero: productFile(
    "gutter-protection-hero", 1280, 720,
    "Central Pennsylvania home with white seamless aluminum gutters fitted with low-profile stainless micro-mesh gutter protection beneath autumn trees.",
  ),
  gutterProtectionCloseup: productFile(
    "gutter-protection-closeup", 1152, 864,
    "Clean stainless-steel micro-mesh gutter protection on a white seamless gutter below a shingle roof, with autumn maple leaves falling through the air past the gutter and none resting on the mesh.",
  ),
  gutterProtectionRainFlow: productFile(
    "gutter-protection-rain-flow", 1152, 864,
    "Steady rain draining through clean stainless micro-mesh gutter protection into a white seamless gutter, with the front edge of the gutter clear and no water overflowing.",
  ),
  gutterProtectionComparison: productFile(
    "gutter-protection-comparison", 1400, 722,
    "Side-by-side real home comparison showing a clogged, overflowing unprotected gutter on the left versus a clean stainless micro-mesh gutter protection system on the right.",
  ),
  gutterProtectionWithReal: productFile(
    "gutter-protection-with-real", 1200, 900,
    "Real Pennsylvania home roof edge equipped with stainless micro-mesh gutter protection keeping the seamless white gutter completely clear.",
  ),
  gutterProtectionWithoutReal: productFile(
    "gutter-protection-without-real", 1200, 900,
    "Real unprotected residential gutter packed with wet leaves and debris streaking down the white aluminum fascia.",
  ),
  windowsHero: productFile(
    "windows-hero", 1280, 720,
    "Central Pennsylvania brick and stone home upgraded with energy-efficient white double-hung replacement windows and custom exterior trim capping.",
  ),
  windowsDoubleHung: productFile(
    "windows-double-hung", 1152, 864,
    "Interior view of a newly installed white vinyl double-hung replacement window with crisp sash lines, cam-lock hardware, and clear multi-pane glass.",
  ),
  windowsGlassCutaway: productFile(
    "windows-glass-cutaway", 1152, 864,
    "Corner cutaway of a multi-chamber insulated vinyl replacement window frame showing foam-filled thermal chambers, warm-edge spacer, and multi-pane insulated glass.",
  ),
  windowsStyles: productFile(
    "windows-styles", 1280, 720,
    "Renovated Pennsylvania home featuring coordinated white replacement windows including bay, casement, and double-hung styles.",
  ),
  sidingHero: productFile(
    "siding-hero", 1280, 720,
    "Central Pennsylvania two-story home newly clad in slate-blue horizontal insulated lap siding paired with crisp white vertical board-and-batten gable accents.",
  ),
  sidingTextureCloseup: productFile(
    "siding-texture-closeup", 1152, 864,
    "Close-up of deep-shadow-line horizontal super-polymer lap siding with authentic cedar woodgrain texture meeting a crisp white corner trim post.",
  ),
  sidingInsulatedBacking: productFile(
    "siding-insulated-backing", 1152, 864,
    "Insulated siding panel cross-section showing contoured rigid EPS foam thermal backing bonded behind a textured cedar-grain exterior siding panel.",
  ),
  sidingTrimSoffit: productFile(
    "siding-trim-soffit", 1280, 720,
    "Exterior eave detail showing white vented vinyl soffit, aluminum-wrapped fascia, seamless gutter tie-in, and vertical board-and-batten siding.",
  ),
} as const;

export const photos = {
  home: productPhotos.roofingHero,
  farmhouse: genFile("roof-replacement-stone-farmhouse", 1280, 720, "A stone farmhouse with dark architectural shingles and a masonry chimney."),
  brickColonial: productPhotos.roofingHero,
  crew: genFile("roof-replacement-harnessed-crew", 1280, 720, "Roofers wearing safety harnesses working across a pitched residential roof slope."),
  tearOff: genFile("roof-replacement-tear-off", 1280, 720, "A full roof replacement tear-off in progress so the wood decking can be inspected before new underlayment and shingles go down."),
  flashing: productPhotos.roofingCraftsmanship,
  iceDam: genFile("roof-repair-ice-dam", 1280, 720, "Snow and ice along the lower edge of a sloped roof where proper ice-and-water barrier and attic ventilation protect the eave."),
  storm: genFile("storm-damage-missing-shingles", 1024, 1024, "Missing asphalt shingles after wind and storm damage on a residential roof slope."),
  twins: productPhotos.sidingHero,
  splitLevel: productPhotos.sidingTextureCloseup,
  vinyl: productPhotos.sidingInsulatedBacking,
  brickRanch: productPhotos.windowsHero,
  stoneOpening: productPhotos.windowsDoubleHung,
  seamless: productPhotos.gutterProtectionWithReal,
  protection: productPhotos.gutterProtectionCloseup,
  street: genFile("borough-street-mixed-homes", 1120, 630, "A Central Pennsylvania borough street with varied residential rooflines."),
  ladder: genFile("gutter-installation-worker-ladder", 1280, 720, "An exterior technician aligning a seamless gutter along the roof eave."),
  overflow: productPhotos.gutterProtectionWithoutReal,
  aerial: genFile("neighborhood-aerial-new-roof", 1120, 630, "An aerial view of Pennsylvania neighborhood rooftops and yards."),
  inspection: genFile("roof-inspection-harnessed-roofer", 1280, 720, "An on-site roof inspection checking shingles, flashing, and ventilation."),
  metal: productPhotos.roofingMetal,
  cape: genFile("roof-replacement-brick-cape-cod", 1120, 630, "A brick Cape Cod home with a fresh architectural shingle roof."),
  rows: genFile("roof-replacement-harrisburg-brick-rowhomes", 1280, 720, "Central Pennsylvania brick rowhomes with closely spaced roof edges."),
  suburban: genFile("roof-replacement-suburban-colonial", 1280, 720, "A suburban colonial home with a broad shingle roof and clean exterior trim."),
  ranch: genFile("roof-replacement-york-brick-ranch", 1280, 720, "A low-slope residential roof across a Pennsylvania brick ranch."),
  winter: genFile("roof-winter-farmhouse-snow", 1280, 720, "A Pennsylvania farmhouse roof holding up through winter snow."),
  victorian: productPhotos.sidingTrimSoffit,
  tarp: genFile("storm-damage-emergency-tarp", 1280, 720, "A roof slope documented and protected after severe wind damage."),
  tree: genFile("storm-damage-tree-on-roof", 1280, 720, "Storm-related roof impact requiring thorough structural and decking inspection."),
  twinWindows: productPhotos.windowsStyles,
} as const;

export const servicePhoto: Record<ServiceSlug, Photo> = {
  roofing: productPhotos.roofingHero,
  "gutter-protection": productPhotos.gutterProtectionHero,
  windows: productPhotos.windowsHero,
  siding: productPhotos.sidingHero,
  gutters: productPhotos.gutterProtectionWithReal,
};

export const serviceGallery: Record<ServiceSlug, Photo[]> = {
  roofing: [productPhotos.roofingShingleCloseup, productPhotos.roofingMetal, productPhotos.roofingCraftsmanship],
  "gutter-protection": [productPhotos.gutterProtectionComparison, productPhotos.gutterProtectionCloseup, productPhotos.gutterProtectionRainFlow],
  windows: [productPhotos.windowsDoubleHung, productPhotos.windowsGlassCutaway, productPhotos.windowsStyles],
  siding: [productPhotos.sidingTextureCloseup, productPhotos.sidingInsulatedBacking, productPhotos.sidingTrimSoffit],
  gutters: [productPhotos.gutterProtectionWithReal, productPhotos.gutterProtectionComparison, productPhotos.gutterProtectionHero],
};

export const countyPhoto: Record<Town["county"], Photo> = {
  lancaster: productPhotos.roofingHero,
  chester: productPhotos.windowsHero,
  delaware: productPhotos.sidingHero,
  york: productPhotos.gutterProtectionHero,
  cumberland: productPhotos.roofingMetal,
  dauphin: photos.rows,
  adams: productPhotos.sidingTrimSoffit,
  franklin: productPhotos.roofingMetal,
  lebanon: productPhotos.windowsStyles,
};

const boroughPhotos = [productPhotos.roofingHero, productPhotos.sidingHero, productPhotos.windowsHero, productPhotos.gutterProtectionHero, photos.cape];
const townshipPhotos = [productPhotos.roofingMetal, productPhotos.gutterProtectionWithReal, productPhotos.windowsStyles, productPhotos.sidingTextureCloseup, photos.suburban];

const localServicePhotos: Record<ServiceSlug, Photo[]> = {
  roofing: [productPhotos.roofingHero, productPhotos.roofingShingleCloseup, productPhotos.roofingMetal, productPhotos.roofingCraftsmanship, photos.cape],
  "gutter-protection": [productPhotos.gutterProtectionHero, productPhotos.gutterProtectionComparison, productPhotos.gutterProtectionCloseup, productPhotos.gutterProtectionRainFlow, productPhotos.gutterProtectionWithReal],
  windows: [productPhotos.windowsHero, productPhotos.windowsDoubleHung, productPhotos.windowsGlassCutaway, productPhotos.windowsStyles, productPhotos.windowsHero],
  siding: [productPhotos.sidingHero, productPhotos.sidingTextureCloseup, productPhotos.sidingInsulatedBacking, productPhotos.sidingTrimSoffit, productPhotos.sidingHero],
  gutters: [productPhotos.gutterProtectionWithReal, productPhotos.gutterProtectionComparison, productPhotos.gutterProtectionHero, productPhotos.gutterProtectionRainFlow, productPhotos.gutterProtectionCloseup],
};

export function townPhotos(town: Town, service?: ServiceSlug): Photo[] {
  const residential = town.kind === "township" ? townshipPhotos : boroughPhotos;
  const pool = service ? localServicePhotos[service] : residential;
  const keyword = service ? serviceKeyword[service].h1.toLowerCase() : "roofing and exterior work";
  const selection = [0, 1, 2].map((offset) => pool[(town.photoIndex + offset) % pool.length]);
  return selection.map((photo) => ({
    ...photo,
    alt: `${photo.alt.split(". ")[0].replace(/\.$/, "")} for ${keyword} in ${town.name}, PA.`,
  }));
}

export const serviceBlurb: Record<ServiceSlug, string> = {
  roofing: "Full architectural shingle and standing-seam metal roof replacements with decking, flashing, and ventilation itemized in writing.",
  "gutter-protection": "Stainless micro-mesh gutter protection engineered to shed maple leaves, pine needles, and roof grit while handling heavy Pennsylvania rain.",
  windows: "Authorized ProVia distributor — custom-measured Endure, Aeris, and Aspect replacement windows & doors quoted honestly per opening.",
  siding: "Authorized ProVia distributor — CedarMAX insulated siding, HeartTech super-polymer lap siding, board & batten, and custom trim.",
  gutters: "Custom-extruded seamless aluminum gutters, hidden hangers, and properly sized downspouts built to move roof water away from your foundation.",
};

export const serviceKeyword: Record<ServiceSlug, { h1: string; variation: string }> = {
  roofing: { h1: "Roofing", variation: "Roof Replacement & Roofers" },
  "gutter-protection": { h1: "Gutter Protection", variation: "Micro-Mesh Gutter Protection" },
  windows: { h1: "Windows and Doors", variation: "ProVia Window Replacement" },
  siding: { h1: "Siding", variation: "ProVia Insulated & Vinyl Siding" },
  gutters: { h1: "Gutters", variation: "Seamless Gutter Installation" },
};
