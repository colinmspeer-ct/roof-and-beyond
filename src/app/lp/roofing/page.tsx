import type { Metadata } from "next";
import { LpTemplate } from "@/components/lp-template";
import { productPhotos } from "@/content/media";

export const metadata: Metadata = {
  title: "Free Central PA Roof Replacement Quote",
  description:
    "Get a free written quote for GAF & CertainTeed architectural shingle or standing-seam metal roof replacement in Central PA. Call (717) 804-0990.",
  robots: { index: false, follow: false },
};

export default function LpRoofingPage() {
  return (
    <LpTemplate
      config={{
        service: "roofing",
        eyebrow: "Central PA Residential Roofing",
        headline: "Full Roof Replacement —",
        headlineAccent: "Written Quote, Zero Surprises.",
        subheadline:
          "GAF & CertainTeed architectural shingle systems and standing-seam metal roofs installed across 7 Central PA counties. Full tear-off, decking check, and flashing itemized on paper.",
        checks: [
          "GAF & CertainTeed architectural shingles + standing-seam metal",
          "Ice-and-water shield, drip edge, flashing & ridge ventilation included",
          "Retail replacements & clear storm-damage photo documentation",
        ],
        formTitle: "Get Your Free Roofing Estimate",
        formCta: "Get My Free Roof Quote",
        heroPhoto: productPhotos.roofingHero,
        highlightsEyebrow: "Built for Pennsylvania Weather",
        highlightsTitle: "A complete roofing system from the deck up",
        highlights: [
          {
            title: "Architectural Shingle Systems",
            body: "Heavyweight dimensional shingles in GAF & CertainTeed styles engineered for Central PA wind and winter freeze-thaw cycles.",
          },
          {
            title: "Standing-Seam Metal Roofing",
            body: "Crisp concealed-fastener metal roofs for farmhouses, porches, and homeowners seeking decades of low-maintenance protection.",
          },
          {
            title: "Every Critical Detail Itemized",
            body: "Wood decking inspection, synthetic underlayment, valley ice-and-water barrier, pipe boots, and chimney flashing.",
          },
          {
            title: "Storm & Hail Photo Inspection",
            body: "Honest on-site photo documentation after high winds or hail so you know exactly what needs replacing.",
          },
        ],
        galleryTitle: "Roofing Systems & Craftsmanship",
        gallery: [
          productPhotos.roofingShingleCloseup,
          productPhotos.roofingMetal,
          productPhotos.roofingCraftsmanship,
        ],
        faqs: [
          {
            q: "What roofing brands and styles do you install?",
            a: "We install GAF and CertainTeed architectural asphalt shingle systems as well as standing-seam metal roofing for Central PA homes.",
          },
          {
            q: "What does my free roofing inspection include?",
            a: "We inspect your shingles, flashing, valleys, chimney transitions, ridge/soffit ventilation, and attic/deck indicators in person and provide a clear line-by-line written quote.",
          },
          {
            q: "Do you help document wind or hail storm damage?",
            a: "Yes. We provide clear on-site photos of missing shingles, wind creases, or hail impact so you have honest documentation.",
          },
          {
            q: "Is there any obligation after I get my written quote?",
            a: "None. Nothing is scheduled until you review and approve the written scope.",
          },
        ],
        finalCtaHeading: "Ready for an honest written roof quote?",
        finalCtaBody:
          "Request your free Central PA roof inspection in 30 seconds or call (717) 804-0990 any day from 9 AM to 8 PM.",
      }}
    />
  );
}
