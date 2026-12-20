import type { Metadata } from "next";
import { LpTemplate } from "@/components/lp-template";
import { productPhotos } from "@/content/media";

export const metadata: Metadata = {
  title: "Free Central PA ProVia Replacement Windows Quote",
  description:
    "Authorized ProVia Distributor for Endure, Aeris, and Aspect replacement windows & doors in Central PA. Honest per-opening written quotes.",
  robots: { index: false, follow: false },
};

export default function LpWindowsPage() {
  return (
    <LpTemplate
      config={{
        service: "windows",
        eyebrow: "Authorized ProVia Distributor · Central PA",
        headline: "ProVia Replacement Windows —",
        headlineAccent: "Honest Per-Opening Quotes.",
        subheadline:
          "Stop heating the outdoors through drafty, fogged glass. We install custom-measured ProVia Endure, Aeris, and Aspect windows & doors with straight written pricing — no 3-hour sales gimmicks.",
        checks: [
          "Authorized ProVia Distributor: Endure™, Aeris™ & Aspect™ series",
          "Multi-chamber insulated frames & warm-edge ComforTech™ glass",
          "Per-opening written pricing — replace a few windows or the whole home",
        ],
        formTitle: "Get Your Free Window Quote",
        formCta: "Get My Free Window Quote",
        heroPhoto: productPhotos.windowsHero,
        isProVia: true,
        highlightsEyebrow: "Professional-Class ProVia Engineering",
        highlightsTitle: "Built for Pennsylvania winters & effortless everyday use",
        highlights: [
          {
            title: "ProVia Endure™ Vinyl",
            body: "Flagship multi-chamber foam-insulated frames with high-efficiency glass packages for quiet, draft-free rooms.",
          },
          {
            title: "ProVia Aeris™ Wood-Clad",
            body: "Real interior wood finishes paired with a durable, low-maintenance vinyl exterior for classic PA homes.",
          },
          {
            title: "Every Architectural Style",
            body: "Double-Hung, Casement, Slider, Picture, Awning, Bay & Bow windows plus ProVia patio and entry doors.",
          },
          {
            title: "Zero Gimmick Pricing",
            body: "No fake 'buy 2 get 2 free' markups. Every opening is custom-measured and priced cleanly on paper.",
          },
        ],
        galleryTitle: "ProVia Window Styles & Thermal Engineering",
        gallery: [
          productPhotos.windowsDoubleHung,
          productPhotos.windowsGlassCutaway,
          productPhotos.windowsStyles,
        ],
        faqs: [
          {
            q: "Are you an Authorized ProVia Window Distributor?",
            a: "Yes. Roof & Beyond Home Solutions is an Authorized ProVia Distributor serving Central Pennsylvania with Endure, Aeris, and Aspect replacement windows and patio doors.",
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
        finalCtaHeading: "Ready for draft-free ProVia windows?",
        finalCtaBody:
          "Get an honest per-opening written quote in 30 seconds or call (717) 804-0990.",
      }}
    />
  );
}
