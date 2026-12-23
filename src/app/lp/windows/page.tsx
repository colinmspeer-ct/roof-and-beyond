import type { Metadata } from "next";
import { LpTemplate } from "@/components/lp-template";
import { productPhotos } from "@/content/media";

export const metadata: Metadata = {
  title: "Free Central PA Window Quote",
  description:
    "Get a free window quote in Central PA. We measure each opening and give you written pricing for vinyl or wood-clad replacement windows and patio doors.",
  robots: { index: false, follow: false },
};

export default function LpWindowsPage() {
  return (
    <LpTemplate
      config={{
        service: "windows",
        eyebrow: "Custom-Measured Windows · Central PA",
        headline: "Replacement Windows —",
        headlineAccent: "Honest Per-Opening Quotes.",
        subheadline:
          "Tired of drafts and fogged glass? We measure every opening and give you straight written pricing for replacement windows and doors.",
        checks: [
          "Vinyl and wood-clad options to match your home",
          "Multi-chamber insulated frames & warm-edge glass",
          "Per-opening written pricing — replace a few windows or the whole home",
        ],
        formTitle: "Get Your Free Window Quote",
        formCta: "Get My Free Window Quote",
        heroPhoto: productPhotos.windowsHero,
        highlightsEyebrow: "Window Materials & Glass",
        highlightsTitle: "Built for Pennsylvania winters & effortless everyday use",
        highlights: [
          {
            title: "Energy-Efficient Vinyl",
            body: "Multi-chamber foam-insulated frames with high-efficiency glass packages for quiet, draft-free rooms.",
          },
          {
            title: "Wood-Clad Vinyl",
            body: "Real interior wood finishes paired with a durable, low-maintenance vinyl exterior for classic PA homes.",
          },
          {
            title: "Every Architectural Style",
            body: "Double-Hung, Casement, Slider, Picture, Awning, Bay & Bow windows plus patio and entry doors.",
          },
          {
            title: "Zero Gimmick Pricing",
            body: "No fake 'buy 2 get 2 free' markups. Every opening is custom-measured and priced cleanly on paper.",
          },
        ],
        galleryTitle: "Window Styles & Glass Options",
        gallery: [
          productPhotos.windowsDoubleHung,
          productPhotos.windowsGlassCutaway,
          productPhotos.windowsStyles,
        ],
        faqs: [
          {
            q: "What window styles can I choose from?",
            a: "We install double-hung, casement, sliding, picture, awning, bay, and bow windows. We also install patio and entry doors.",
          },
          {
            q: "Do I need to replace all of my windows at once?",
            a: "No. Every opening is measured and priced individually in writing, so you can replace just a few drafty windows or upgrade the whole house.",
          },
          {
            q: "Is exterior trim capping and old-window haul-away included?",
            a: "Yes. Your written scope spells out precision installation, exterior aluminum trim capping where needed, full cleanup, and hauling away old units.",
          },
          {
            q: "How fast can you come out to measure?",
            a: "We schedule free in-home window measurements 7 days a week from 9 AM to 8 PM across 7 Central PA counties.",
          },
        ],
        finalCtaHeading: "Ready for draft-free windows?",
        finalCtaBody:
          "Get an honest per-opening written quote in 30 seconds or call (717) 804-0990.",
      }}
    />
  );
}
