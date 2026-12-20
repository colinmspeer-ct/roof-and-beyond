import type { Metadata } from "next";
import { LpTemplate } from "@/components/lp-template";
import { productPhotos } from "@/content/media";

export const metadata: Metadata = {
  title: "Free Central PA ProVia Siding Installation Quote",
  description:
    "Authorized ProVia Distributor for CedarMAX insulated siding, HeartTech super-polymer lap siding, board & batten, and trim in Central PA.",
  robots: { index: false, follow: false },
};

export default function LpSidingPage() {
  return (
    <LpTemplate
      config={{
        service: "siding",
        eyebrow: "Authorized ProVia Distributor · Central PA",
        headline: "ProVia Insulated & Vinyl Siding —",
        headlineAccent: "Curb Appeal Built to Last.",
        subheadline:
          "Upgrade faded or storm-damaged walls with ProVia CedarMAX® continuous insulated siding, HeartTech® super-polymer lap siding, and crisp Board & Batten accents across 7 Central PA counties.",
        checks: [
          "Authorized ProVia Distributor: CedarMAX®, HeartTech® & Cedar Peaks®",
          "Continuous rigid EPS foam thermal backing & authentic cedar woodgrain",
          "Complete moisture wrap, vented soffit, fascia & trim capping in writing",
        ],
        formTitle: "Get Your Free Siding Estimate",
        formCta: "Get My Free Siding Quote",
        heroPhoto: productPhotos.sidingHero,
        isProVia: true,
        highlightsEyebrow: "ProVia Super Polymer Cladding",
        highlightsTitle: "Beauty, rigidity & thermal performance on every wall",
        highlights: [
          {
            title: "CedarMAX® Insulated Siding",
            body: "ASTM D7793 certified rigid EPS foam insulation bonded behind thick cedar-grain panels for continuous exterior thermal protection.",
          },
          {
            title: "HeartTech® & Cedar Peaks®",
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
        galleryTitle: "ProVia Siding Profiles, Thermal Backing & Trim Finish",
        gallery: [
          productPhotos.sidingTextureCloseup,
          productPhotos.sidingInsulatedBacking,
          productPhotos.sidingTrimSoffit,
        ],
        faqs: [
          {
            q: "What ProVia siding products do you install?",
            a: "As an Authorized ProVia Distributor, we install CedarMAX Super Polymer Insulated Siding, HeartTech and Cedar Peaks super-polymer lap siding, vertical Board & Batten, and matching soffit and trim.",
          },
          {
            q: "Why choose ProVia CedarMAX insulated siding over standard vinyl?",
            a: "CedarMAX integrates contoured rigid EPS foam behind the panel, providing continuous exterior insulation, stronger impact resistance, straighter wall lines, and noticeable sound dampening.",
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
          "Request your free Central PA ProVia siding estimate in 30 seconds or call (717) 804-0990.",
      }}
    />
  );
}
