import type { Metadata } from "next";
import { LpTemplate } from "@/components/lp-template";
import { productPhotos } from "@/content/media";

export const metadata: Metadata = {
  title: "Free Central PA Siding Quote",
  description:
    "Request a free siding quote in Central PA. Compare insulated vinyl, lap siding, and board and batten with written pricing for siding and trim.",
  robots: { index: false, follow: false },
};

export default function LpSidingPage() {
  return (
    <LpTemplate
      config={{
        service: "siding",
        eyebrow: "Siding Installation · Central PA",
        headline: "Insulated Vinyl Siding —",
        headlineAccent: "Curb Appeal Built to Last.",
        subheadline:
          "Replace faded or storm-damaged siding with insulated vinyl, horizontal lap siding, or board and batten. We serve seven Central PA counties.",
        checks: [
          "Heavy-gauge lap siding and vertical board and batten",
          "Continuous rigid EPS foam thermal backing & authentic cedar woodgrain",
          "Complete moisture wrap, vented soffit, fascia & trim capping in writing",
        ],
        formTitle: "Get Your Free Siding Estimate",
        formCta: "Get My Free Siding Quote",
        heroPhoto: productPhotos.sidingHero,
        highlightsEyebrow: "Vinyl Siding Options",
        highlightsTitle: "Beauty, rigidity & thermal performance on every wall",
        highlights: [
          {
            title: "Insulated Vinyl Siding",
            body: "ASTM D7793 certified rigid EPS foam insulation bonded behind thick cedar-grain panels for continuous exterior thermal protection.",
          },
          {
            title: "Heavy-Gauge Lap Siding",
            body: "Heavy-gauge .044-inch to .050-inch super-polymer panels with double-ply nailing hems and high-wind locking systems.",
          },
          {
            title: "Board & Batten + Trim",
            body: "Pair horizontal lap siding with vertical board-and-batten gables, wide corner posts, and crisp window trim.",
          },
          {
            title: "Vented Soffit & Fascia",
            body: "Complete eave protection with vented vinyl soffit and aluminum-wrapped fascia tied cleanly into your gutters.",
          },
        ],
        galleryTitle: "Siding Profiles, Insulation & Trim",
        gallery: [
          productPhotos.sidingTextureCloseup,
          productPhotos.sidingInsulatedBacking,
          productPhotos.sidingTrimSoffit,
        ],
        faqs: [
          {
            q: "What siding options do you install?",
            a: "We install insulated vinyl, horizontal lap siding, and vertical board and batten with matching soffit and trim.",
          },
          {
            q: "Why choose insulated siding over standard vinyl?",
            a: "Contoured foam supports the vinyl panels, helps keep wall lines straight, and adds a layer of insulation that can also reduce outside noise.",
          },
          {
            q: "Do you inspect sheathing and housewrap before installing new siding?",
            a: "Yes. We inspect wall sheathing, moisture barriers, flashing around windows/doors, and soffit/fascia condition so water stays outside your home.",
          },
          {
            q: "How do I schedule my free siding measurement?",
            a: "Complete the 30-second form above or call (717) 804-0990 any day from 9 AM to 8 PM for a free on-site measurement and written quote.",
          },
        ],
        finalCtaHeading: "Ready to transform your home's exterior?",
        finalCtaBody:
          "Request your free Central PA siding estimate in 30 seconds or call (717) 804-0990.",
      }}
    />
  );
}
