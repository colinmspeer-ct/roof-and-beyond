import { GoogleReviewSection } from "@/components/google-review";
import type { Metadata } from "next";
import { EstimateSection } from "@/components/estimate-card";
import { JsonLd } from "@/components/json-ld";
import { HeroActions, PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { CountyCards, ServiceCards, Steps } from "@/components/sections";
import { TrustSignals } from "@/components/trust-signals";
import { brand, socialImage } from "@/content/brand";
import { serviceAreaListLower } from "@/content/service-area";
import { productPhotos } from "@/content/media";
import { breadcrumbNode } from "@/lib/schema";

const title = "Roofing, Gutter Protection, ProVia Windows & Siding | Exterior Services";
const description =
  "Explore Roof & Beyond exterior services in Central PA: roof replacement, micro-mesh gutter protection, ProVia windows & siding, and seamless gutters.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: brand.dba,
    url: `${brand.url}/exterior/`,
    images: [socialImage],
  },
  alternates: { canonical: "/exterior/" },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Exterior Services", path: "/exterior/" },
];

export default function ExteriorHubPage() {
  return (
    <main>
      <JsonLd data={breadcrumbNode(crumbs)} />
      <PageHero
        photo={productPhotos.roofingHero}
        crumbs={crumbs}
        compact
        eyebrow={`Four Core Exterior Systems · PA HIC #${brand.hic}`}
        title={
          <>
            Exterior Upgrades Built for{" "}
            <span className="text-orange">Central PA Homes</span>
          </>
        }
        sub={`Roof replacement, stainless micro-mesh gutter protection, Authorized ProVia windows and siding, and seamless gutters across ${serviceAreaListLower}.`}
        actions={<HeroActions estimateHref="#estimate" phoneDisplay={brand.phoneDisplay} phoneTel={brand.phoneTel} />}
      />
      <TrustSignals />

      <section className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
        <SectionHeading
          eyebrow="Our Services"
          title="Every exterior trade measured & quoted in writing"
          intro="Need more than one project checked at once — like roof + seamless gutters + gutter protection? We can inspect everything in a single visit."
        />
        <div className="mt-10">
          <ServiceCards />
        </div>
      </section>

      <section className="bg-sand">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
          <SectionHeading eyebrow="How it works" title="Four simple steps to a written estimate" />
          <div className="mt-10">
            <Steps />
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
          <SectionHeading eyebrow="Service Area" title="Seven Central Pennsylvania counties" />
          <div className="mt-10">
            <CountyCards />
          </div>
        </div>
      </section>

      <GoogleReviewSection />

      <EstimateSection
        heading="Request your free exterior estimate"
        body="Tell us which exterior projects are on your list and your ZIP code. We inspect in person and provide a clear written quote."
      />
    </main>
  );
}
