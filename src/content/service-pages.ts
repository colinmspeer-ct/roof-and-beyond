import type { ServiceSlug } from "@/content/brand";

export type ServicePage = {
  slug: ServiceSlug;
  label: string;
  nav: string;
  badge?: string;
  heroTitle: string;
  heroHighlight: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lede: string;
  highlights: { title: string; body: string }[];
  paragraphs: string[];
  faqs: { q: string; a: string }[];
  image: { src: string; alt: string; width: number; height: number };
};

export const servicePages: Record<ServiceSlug, ServicePage> = {
  roofing: {
    slug: "roofing",
    label: "Roofing",
    nav: "Roofing",
    badge: "GAF & CertainTeed Shingles · Standing-Seam Metal",
    heroTitle: "Full Roof Replacement Built for",
    heroHighlight: "Central Pennsylvania Weather",
    metaTitle: "Roof Replacement in Central PA | Architectural Shingle & Metal Roofing",
    metaDescription:
      "Full residential roof replacements across 7 Central PA counties using GAF & CertainTeed architectural shingles and metal roofing. Free written quote.",
    h1: "A complete roofing system — not a quick shingle patch",
    lede: "We replace aging and storm-damaged residential roofs with proven GAF and CertainTeed architectural shingles or standing-seam metal — with decking, ice-and-water barrier, flashing, and balanced ridge ventilation itemized in writing.",
    highlights: [
      {
        title: "GAF & CertainTeed Architectural Shingles",
        body: "Heavyweight dimensional shingles engineered for Central PA wind, snow loads, and crisp curb appeal.",
      },
      {
        title: "Standing-Seam Metal Roofing",
        body: "Long-life concealed-fastener metal roofs ideal for farmhouses, porches, and low-maintenance modern upgrades.",
      },
      {
        title: "Complete System Details Included",
        body: "Full tear-off, wood decking inspection, synthetic underlayment, ice-and-water shield, drip edge, pipe boots, and chimney flashing.",
      },
      {
        title: "Retail & Storm Photo Documentation",
        body: "Clear on-site photos of hail or wind damage so you have honest facts whether paying retail or reviewing a claim.",
      },
    ],
    paragraphs: [
      "Homes across Lancaster, York, Cumberland, Dauphin, Adams, Franklin, and Lebanon counties face hot humid summers, freeze-thaw winters, and high-wind storms. A dependable roof replacement starts beneath the shingles: inspecting the roof deck, sealing valleys and eaves with ice-and-water barrier, and pairing soffit intake with properly balanced ridge ventilation.",
      "We install proven GAF and CertainTeed architectural asphalt shingle systems as well as standing-seam metal roofing. Every material, color option, flashing detail, and decking allowance is spelled out clearly on your written estimate before work is scheduled.",
      "Whether your roof is reaching the end of its lifespan or took wind and hail damage in a recent storm, we inspect the slopes in person, take clear photos, and give you a straight written scope with zero hidden add-ons.",
    ],
    faqs: [
      {
        q: "What roofing materials do you install?",
        a: "We install GAF and CertainTeed architectural asphalt shingle systems as well as standing-seam metal roofing for Central Pennsylvania homes. We walk you through styles and colors during your free on-site estimate.",
      },
      {
        q: "What is included in a written roof replacement estimate?",
        a: "Your written estimate spells out the full tear-off, decking inspection, synthetic underlayment, ice-and-water shield, drip edge, chimney and valley flashing, pipe boots, ridge ventilation, and cleanup.",
      },
      {
        q: "Can you inspect my roof after a hail or wind storm?",
        a: "Yes. We inspect the roof in person and provide clear photo documentation of missing shingles, bruised mats, or damaged flashing so you know exactly what your roof needs.",
      },
      {
        q: "How do I schedule a free roofing estimate?",
        a: "Use the 2-step quote form on this page or call (717) 804-0990 any day from 9 AM to 8 PM. We inspect in person and give you a clear written quote.",
      },
    ],
    image: {
      src: "/images/products/roofing-hero.webp",
      alt: "Central Pennsylvania home with a newly installed charcoal architectural shingle roof.",
      width: 1280,
      height: 720,
    },
  },
  "gutter-protection": {
    slug: "gutter-protection",
    label: "Gutter Protection",
    nav: "Gutter Protection",
    badge: "Stainless Micro-Mesh Gutter Protection",
    heroTitle: "Never Clean Gutters Again with",
    heroHighlight: "Permanent Gutter Protection",
    metaTitle: "Gutter Protection in Central PA | Micro-Mesh Leaf & Debris Protection",
    metaDescription:
      "Stainless micro-mesh gutter protection for Central PA homes. Keep maple leaves, pine needles, and roof grit out of your gutters. Free inspection.",
    h1: "Engineered to stop maple leaves, pine needles, and roof grit",
    lede: "Stop climbing ladders every fall and spring. Our stainless micro-mesh gutter protection sheds leaves and pine needles off the top while letting heavy Pennsylvania downpours flow freely into your seamless gutters.",
    highlights: [
      {
        title: "Blocks Fine Debris & Maple Seeds",
        body: "Surgical-grade micro-mesh keeps out oak tassels, pine needles, maple helicopters, and shingle grit that clog cheap screens.",
      },
      {
        title: "Built for Heavy PA Downpours",
        body: "Precision mesh draws rainwater cleanly into the gutter trough instead of overshooting onto your siding or foundation.",
      },
      {
        title: "Fits Existing Sound Gutters or New Seamless",
        body: "We inspect pitch, hangers, fascia, and downspouts first — install on sound existing gutters or pair with new seamless gutters.",
      },
      {
        title: "Protects Fascia, Basements & Walkways",
        body: "Eliminate overflowing water, rotted wood trim, foundation pooling, and dangerous winter icicles.",
      },
    ],
    paragraphs: [
      "Central Pennsylvania trees drop debris year-round — spring oak tassels and maple helicopters, summer storm twigs, fall leaves, and winter pine needles. Open gutters pack with wet sludge, pull away from the fascia under weight, and dump rainwater right against your foundation.",
      "Cheap foam inserts trap wet debris and cheap plastic screens warp or clog. Our low-profile stainless micro-mesh gutter protection mounts cleanly to your roofline, stays nearly invisible from the street, and keeps leaves on top so the wind blows them away.",
      "Every free inspection includes a full check of your existing gutter alignment, fascia condition, and downspout flow — followed by a straight linear-foot written quote with zero pressure.",
    ],
    faqs: [
      {
        q: "Does gutter protection block pine needles and maple helicopters?",
        a: "Yes. Unlike wide-slot plastic screens, fine stainless micro-mesh blocks small debris like pine needles, maple seeds, oak tassels, and shingle grit while letting rainwater pass straight through.",
      },
      {
        q: "Can gutter protection be installed on my existing gutters?",
        a: "Yes, as long as your existing gutters and fascia are structurally sound. During your free inspection, we check pitch, hangers, and seams first so you know whether protection alone or new seamless gutters makes more sense.",
      },
      {
        q: "Will rainwater overshoot during heavy summer storms?",
        a: "No. Properly pitched gutters paired with micro-mesh gutter protection handle heavy Pennsylvania rainstorms cleanly without cascading over the front edge.",
      },
      {
        q: "How is gutter protection priced?",
        a: "We measure your exact linear footage, corners, and roofline height in person and give you a clear written quote on the spot — no inflated gimmick pricing.",
      },
    ],
    image: {
      src: "/images/products/gutter-protection-hero.webp",
      alt: "Central Pennsylvania home with seamless gutters and stainless micro-mesh gutter protection.",
      width: 1280,
      height: 720,
    },
  },
  windows: {
    slug: "windows",
    label: "Windows & Doors",
    nav: "Windows & Doors",
    badge: "Authorized ProVia Distributor",
    heroTitle: "Authorized ProVia",
    heroHighlight: "Replacement Windows & Doors",
    metaTitle: "ProVia Replacement Windows in Central PA | Authorized ProVia Distributor",
    metaDescription:
      "Authorized ProVia distributor in Central PA for Endure, Aeris, and Aspect replacement windows & patio doors. Honest per-opening written quotes.",
    h1: "Professional-class ProVia windows — measured and quoted per opening",
    lede: "As an Authorized ProVia Distributor, we install ProVia Endure, Aeris wood-clad vinyl, and Aspect replacement windows and patio doors — built for Pennsylvania winters and priced honestly line by line.",
    highlights: [
      {
        title: "ProVia Endure™ Vinyl Windows",
        body: "Multi-chamber insulated frames with ComforTech™ warm-edge glass packages for standout thermal efficiency and quiet comfort.",
      },
      {
        title: "ProVia Aeris™ Wood-Clad & Aspect™ Series",
        body: "Real wood interiors with low-maintenance vinyl exteriors (Aeris) or streamlined mid-tier performance (Aspect) tailored to your home.",
      },
      {
        title: "Every Style Custom-Measured",
        body: "Double-Hung, Casement, Slider, Picture, Awning, Bay & Bow windows, plus matching ProVia entry and sliding patio doors.",
      },
      {
        title: "Honest Per-Opening Written Pricing",
        body: "No inflated 'buy 2 get 2 free' sales games. Every window opening is measured and priced clearly in writing.",
      },
    ],
    paragraphs: [
      "Drafty sashes, condensation fogged between glass panes, and sticking balances make Pennsylvania winters uncomfortable and drive up heating and cooling bills. As an Authorized ProVia Distributor, Roof & Beyond brings professional-class custom windows directly to Central PA homeowners.",
      "Whether you choose ProVia Endure vinyl windows for maximum energy efficiency, Aeris wood-clad vinyl for authentic interior woodwork, or Aspect for clean everyday value, every unit is custom-built to your exact openings and finished with crisp exterior trim capping.",
      "You never have to replace your whole house at once unless you want to. We measure each opening in person and hand you a straightforward, line-by-line written estimate.",
    ],
    faqs: [
      {
        q: "Are you an authorized ProVia window distributor?",
        a: "Yes. Roof & Beyond Home Solutions is an Authorized ProVia Distributor, giving you direct access to ProVia Endure, Aeris, and Aspect replacement windows and patio doors.",
      },
      {
        q: "What window styles can you install?",
        a: "We install Double-Hung, Casement, Horizontal Slider, Picture, Awning, Bay, and Bow windows, as well as ProVia patio and entry doors.",
      },
      {
        q: "Do I have to replace every window in my house at once?",
        a: "No. Because we measure and price each opening individually, you can replace a few problem windows now or upgrade the entire house at once.",
      },
      {
        q: "Do you handle exterior trim wrapping and old window disposal?",
        a: "Yes. Your written scope covers precision installation, custom exterior aluminum trim capping where needed, full cleanup, and hauling away old windows.",
      },
    ],
    image: {
      src: "/images/products/windows-hero.webp",
      alt: "Central Pennsylvania brick and stone home with newly installed ProVia replacement windows.",
      width: 1280,
      height: 720,
    },
  },
  siding: {
    slug: "siding",
    label: "Siding",
    nav: "Siding",
    badge: "Authorized ProVia Distributor",
    heroTitle: "Authorized ProVia",
    heroHighlight: "Insulated & Super Polymer Siding",
    metaTitle: "ProVia Siding Installation in Central PA | CedarMAX & HeartTech Siding",
    metaDescription:
      "Authorized ProVia siding distributor in Central PA. CedarMAX insulated siding, HeartTech super-polymer lap siding, board & batten, and trim.",
    h1: "ProVia CedarMAX® Insulated & HeartTech® Siding built to last",
    lede: "Transform curb appeal and wrap your home in continuous thermal protection. As an Authorized ProVia Distributor, we install CedarMAX insulated siding, HeartTech and Cedar Peaks super-polymer profiles, vertical Board & Batten, and precision soffit & fascia.",
    highlights: [
      {
        title: "ProVia CedarMAX® Insulated Siding",
        body: "ASTM D7793 certified continuous rigid EPS foam thermal cladding bonded behind an authentic cedar woodgrain super-polymer panel.",
      },
      {
        title: "HeartTech® & Cedar Peaks® Profiles",
        body: "Heavy-gauge .044-inch to .050-inch super-polymer panels with double-ply nailing hems and high-wind locking systems.",
      },
      {
        title: "Board & Batten + Architectural Accents",
        body: "Pair horizontal lap siding with crisp vertical board-and-batten gables, wide corner posts, and custom window trim.",
      },
      {
        title: "Complete Moisture & Trim Protection",
        body: "Inspecting sheathing, housewrap, flashing, vented soffit, and aluminum-wrapped fascia so water stays outside your walls.",
      },
    ],
    paragraphs: [
      "Faded, cracked, or warped siding lets wind-driven rain behind your walls and drags down home value. As an Authorized ProVia Distributor, Roof & Beyond installs ProVia's flagship super-polymer siding systems engineered for Pennsylvania freeze-thaw cycles and high winds.",
      "ProVia CedarMAX Insulated Siding integrates rigid contoured EPS foam directly behind a thick cedar-grain exterior panel — adding rigidity, impact resistance, sound dampening, and continuous exterior thermal insulation. We also install ProVia HeartTech, Cedar Peaks, and vertical Board & Batten for classic or modern farmhouse elevations.",
      "Before a single panel goes up, we inspect sheathing, moisture barriers, flashing around windows and doors, and soffit/fascia ventilation — putting every wall and trim detail in writing.",
    ],
    faqs: [
      {
        q: "What ProVia siding lines do you install?",
        a: "As an Authorized ProVia Distributor, we install ProVia CedarMAX Super Polymer Insulated Siding, HeartTech (.044-inch) and Cedar Peaks (.046-inch / .050-inch) super-polymer lap siding, vertical Board & Batten, and matching soffit and trim.",
      },
      {
        q: "What is the benefit of ProVia CedarMAX insulated siding?",
        a: "CedarMAX bonds contoured rigid EPS foam insulation directly behind the siding panel, creating continuous exterior insulation that helps reduce thermal bridging, deaden outside noise, and keep panels rigid and straight.",
      },
      {
        q: "Do you replace soffit, fascia, and window trim at the same time?",
        a: "Yes. We inspect and quote vented vinyl soffit, aluminum-wrapped fascia, corner posts, and window/door trim capping together so the entire exterior looks cohesive and stays watertight.",
      },
      {
        q: "How do I get a siding estimate?",
        a: "Request a free on-site measurement using the 2-step form on this page or call (717) 804-0990. We bring color and profile options and provide a clear written scope.",
      },
    ],
    image: {
      src: "/images/products/siding-hero.webp",
      alt: "Central Pennsylvania home with slate-blue ProVia insulated lap siding and white board-and-batten gables.",
      width: 1280,
      height: 720,
    },
  },
  gutters: {
    slug: "gutters",
    label: "Seamless Gutters",
    nav: "Seamless Gutters",
    badge: "Custom-Extruded Seamless Aluminum",
    heroTitle: "Custom-Extruded",
    heroHighlight: "Seamless Gutters & Downspouts",
    metaTitle: "Seamless Gutter Installation in Central PA | 5 & 6 Inch Gutters",
    metaDescription:
      "Custom-extruded seamless aluminum gutters, hidden hangers, and properly sized downspouts in Central PA. Optional gutter protection available.",
    h1: "Seamless gutters built to move water away from your foundation",
    lede: "Sectional gutters leak at every seam. We custom-fit seamless aluminum gutters with heavy-duty hidden hangers, tight mitered corners, and properly sized downspouts — with optional stainless micro-mesh gutter protection.",
    highlights: [
      {
        title: "Zero Mid-Run Seams",
        body: "Continuous aluminum troughs custom-cut to your home's exact roofline eliminate leaking joints.",
      },
      {
        title: "Heavy-Duty Hidden Hangers",
        body: "Screwed securely into solid fascia to hold up against heavy Pennsylvania snow and winter ice.",
      },
      {
        title: "Proper Pitch & Downspout Sizing",
        body: "Sloped accurately toward oversized downspouts so water drains rapidly away from basements and walkways.",
      },
      {
        title: "Pair with Gutter Protection",
        body: "Add stainless micro-mesh gutter protection during installation so your new gutters stay clog-free from day one.",
      },
    ],
    paragraphs: [
      "Roof water is one of the fastest ways to damage fascia boards, siding, landscaping, and basement walls. Old sectional gutters separate at the joints, sag away from the roofline, and spill water right next to your foundation.",
      "We install continuous seamless aluminum gutters secured with heavy-duty hidden hangers, clean mitered corners, and downspouts placed to carry water safely away from your home. Before hanging new gutters, we inspect the fascia behind them so nothing gets mounted to rotted wood.",
      "Want to eliminate seasonal gutter cleaning at the same time? Pair your new seamless gutters with our stainless micro-mesh gutter protection in a single visit and one clear written quote.",
    ],
    faqs: [
      {
        q: "Why are seamless gutters better than sectional gutters?",
        a: "Sectional gutters have joints every 10 feet that separate and leak over time. Seamless gutters are extruded in one continuous piece per roofline run, leaving joints only at corners and outlets.",
      },
      {
        q: "Can I add gutter protection to my new seamless gutters?",
        a: "Yes. Installing stainless micro-mesh gutter protection at the same time as new seamless gutters keeps them clear of leaves and pine needles from day one.",
      },
      {
        q: "Do you inspect the fascia board behind the old gutters?",
        a: "Yes. We check fascia and soffit condition during your free inspection so any soft or rotted wood is addressed before new gutters are mounted.",
      },
    ],
    image: {
      src: "/images/products/gutter-protection-with-real.webp",
      alt: "Clean white seamless aluminum gutter installed neatly along a Pennsylvania roof edge.",
      width: 1200,
      height: 900,
    },
  },
};
