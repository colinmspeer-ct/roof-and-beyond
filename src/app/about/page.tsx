import { GoogleReviewSection } from "@/components/google-review";
import type { Metadata } from "next";
import { Award, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { EstimateSection } from "@/components/estimate-card";
import { JsonLd } from "@/components/json-ld";
import { HeroActions, PageHero } from "@/components/page-hero";
import { OwnerBioPlaceholder } from "@/components/placeholders";
import { SectionHeading } from "@/components/section-heading";
import { CountyCards, ServiceCards } from "@/components/sections";
import { TrustSignals } from "@/components/trust-signals";
import { brand, socialImage } from "@/content/brand";
import { serviceAreaListLower } from "@/content/service-area";
import { productPhotos } from "@/content/media";
import { breadcrumbNode, companyGraph } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: "About Roof & Beyond Home Solutions | Central PA Exterior Contractor" },
  description:
    "Roof & Beyond Home Solutions (PA HIC #PA240642) serves Central PA with roof replacement, gutter protection, and authorized ProVia windows & siding.",
  openGraph: {
    title: "About Roof & Beyond Home Solutions",
    description:
      "Central PA residential contractor for roof replacement, gutter protection, and authorized ProVia windows & siding.",
    siteName: brand.dba,
    images: [socialImage],
  },
  alternates: { canonical: "/about/" },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about/" },
];

const facts: [string, string][] = [
  ["Business name", brand.dba],
  ["Legal entity", brand.legalName],
  ["PA HIC registration", `#${brand.hic}`],
  ["Authorized distributor", "ProVia Windows & Siding"],
  ["Public base", brand.locality],
  ["Hours", brand.hours],
  ["Focus", "Residential homes across Central PA"],
];

export default function AboutPage() {
  return (
    <main>
      <JsonLd data={breadcrumbNode(crumbs)} />
      <JsonLd data={companyGraph()} />
      <PageHero
        photo={productPhotos.roofingHero}
        crumbs={crumbs}
        compact
        eyebrow={`PA HIC #${brand.hic} · ${brand.locality}`}
        title={
          <>
            About <span className="text-orange">{brand.dba}</span>
          </>
        }
        sub={`A residential exterior contractor serving homeowners across ${serviceAreaListLower} with honest inspections, proven materials, and clear written scopes.`}
        actions={<HeroActions estimateHref="#estimate" phoneDisplay={brand.phoneDisplay} phoneTel={brand.phoneTel} />}
      />
      <TrustSignals />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-20">
        <div className="space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">How We Work</p>
            <h2 className="mt-2 text-3xl font-extrabold text-navy">
              Straight answers, proven products, and zero pressure
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Homeowners in Central Pennsylvania deserve a contractor who inspects the house
              properly, explains the real condition of the roof, gutters, windows, or siding, and
              puts every detail in writing without high-pressure sales tactics.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                title: `Registered PA Contractor (#${brand.hic})`,
                body: "Operating transparently as Roof & Beyond Home Solutions (Pro Tech Brands LLC) across Central PA.",
              },
              {
                icon: Award,
                title: "Authorized ProVia Distributor",
                body: "Direct access to ProVia Endure, Aeris, and Aspect windows plus CedarMAX insulated and HeartTech siding.",
              },
              {
                icon: FileText,
                title: "Written Line-by-Line Scopes",
                body: "Every slope, opening, linear foot, and flashing detail is itemized on paper before anything is scheduled.",
              },
              {
                icon: CheckCircle2,
                title: "Clean Jobsites & Final Walkthrough",
                body: "Respect for your landscaping, driveway, and schedule — verified together when the project wraps.",
              },
            ].map(({ icon: Icon, title: cardTitle, body }) => (
              <div key={cardTitle} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <Icon aria-hidden="true" className="size-6 text-rust" />
                <h3 className="mt-3 text-lg font-extrabold text-navy">{cardTitle}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>

          <OwnerBioPlaceholder />
        </div>

        <aside className="rounded-2xl border border-line bg-paper p-6 lg:sticky lg:top-28 lg:self-start">
          <h3 className="text-lg font-extrabold text-navy">Company Facts</h3>
          <dl className="mt-4 divide-y divide-line text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="py-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-muted">{k}</dt>
                <dd className="mt-0.5 font-semibold text-navy">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <GoogleReviewSection />

      <section className="mx-auto max-w-7xl px-4 py-14">
        <SectionHeading eyebrow="What We Install" title="Core exterior services for your house" />
        <div className="mt-10">
          <ServiceCards />
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <SectionHeading eyebrow="Service Area" title="Seven Central Pennsylvania counties" />
          <div className="mt-10">
            <CountyCards />
          </div>
        </div>
      </section>

      <EstimateSection
        heading="Request your free written estimate"
        body="Tell us your project and ZIP code below, or call (717) 804-0990 any day between 9 AM and 8 PM."
      />
    </main>
  );
}
