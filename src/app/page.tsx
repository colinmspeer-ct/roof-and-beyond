import { GoogleReviewSection } from "@/components/google-review";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Phone, ShieldCheck } from "lucide-react";
import { EstimateCard } from "@/components/estimate-card";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { HeroActions, PageHero } from "@/components/page-hero";
import { Picture } from "@/components/picture";
import { SectionHeading } from "@/components/section-heading";
import { AnswerBlock, CountyCards, ServiceCards, Steps } from "@/components/sections";
import { TrustSignals } from "@/components/trust-signals";
import { brand, socialImage } from "@/content/brand";
import { serviceAreaListLower, serviceAreaShort } from "@/content/service-area";
import { productPhotos } from "@/content/media";
import { companyGraph, faqNode } from "@/lib/schema";

const title = `Roofing, Gutter Protection, ProVia Windows & Siding in Central PA | ${brand.dba}`;
const description =
  "Central PA roof replacement (GAF & CertainTeed), micro-mesh gutter protection, and authorized ProVia windows & siding. Free written quotes.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    title,
    description,
    siteName: brand.dba,
    url: `${brand.url}/`,
    images: [socialImage],
  },
  alternates: { canonical: "/" },
};

const faqs = [
  {
    q: "What exterior services does Roof & Beyond Home Solutions specialize in?",
    a: "We specialize in four core exterior upgrades for Central Pennsylvania homes: full roof replacement (GAF & CertainTeed architectural shingles and standing-seam metal), seamless gutters & stainless micro-mesh gutter protection, Authorized ProVia replacement windows & doors, and Authorized ProVia insulated & super-polymer siding.",
  },
  {
    q: "Which Pennsylvania counties do you serve?",
    a: `We serve residential homeowners across ${serviceAreaShort} from our base in ${brand.locality}.`,
  },
  {
    q: "Are you an Authorized ProVia Distributor?",
    a: "Yes. Roof & Beyond Home Solutions is an Authorized ProVia Distributor for replacement windows (Endure, Aeris, Aspect) and siding (CedarMAX insulated siding, HeartTech, Cedar Peaks, and Board & Batten).",
  },
  {
    q: "How does your free written estimate work?",
    a: "Pick your service and ZIP code in our 30-second form or call (717) 804-0990. We inspect your home in person, take exact measurements, and hand you a clear line-by-line written quote with zero pressure.",
  },
  {
    q: "Are you registered in Pennsylvania?",
    a: `Yes. Roof & Beyond Home Solutions (Pro Tech Brands LLC) is a registered Pennsylvania Home Improvement Contractor (PA HIC #${brand.hic}).`,
  },
];

export default function HomePage() {
  return (
    <main>
      <JsonLd data={companyGraph()} />
      <JsonLd data={faqNode(faqs)} />

      <PageHero
        photo={productPhotos.roofingHero}
        eyebrow={`Central PA Exterior Specialists · PA HIC #${brand.hic}`}
        title={
          <>
            Central PA Roofing, Gutter Protection &amp;{" "}
            <span className="text-orange">ProVia Windows &amp; Siding</span>
          </>
        }
        sub={`Full exterior upgrades built for Pennsylvania homes across ${serviceAreaListLower}. In-person inspection and straight line-by-line written quotes — 7 days a week.`}
        actions={
          <HeroActions
            estimateHref="#estimate"
            estimateLabel="Get My Free Quote"
            phoneDisplay={brand.phoneDisplay}
            phoneTel={brand.phoneTel}
          />
        }
        checks={[
          "GAF & CertainTeed Roofing",
          "Authorized ProVia Distributor",
          "Micro-Mesh Gutter Protection",
        ]}
        meta={`${brand.hours} · ${brand.locality}`}
        aside={
          <EstimateCard
            idPrefix="hero-estimate"
            title="Get Your Free Written Estimate"
            intro="Takes 15 seconds. Enter your name and phone for a straight written quote."
          />
        }
      />

      <TrustSignals />

      {/* Core 4 Exterior Services Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
        <SectionHeading
          eyebrow="Four Core Exterior Systems"
          title="Everything protecting your home — done right the first time"
          intro="Explore our four core specialties plus seamless gutters. Every quote is measured in person and written line by line."
        />
        <div className="mt-10">
          <ServiceCards />
        </div>
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-rust">
              Satellite Roof Lookup
            </p>
            <p className="mt-1 text-lg font-extrabold text-navy">
              Want an instant online roof price range first?
            </p>
            <p className="mt-0.5 text-sm text-muted">
              Enter your Central PA address to measure your roof by satellite in under 30 seconds.
            </p>
          </div>
          <Link
            href="/roof-estimator/"
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-navy px-5 text-sm font-extrabold text-white shadow-sm hover:bg-navy-deep"
          >
            Try Our Instant Satellite Roof Estimator →
          </Link>
        </div>
      </section>

      {/* Authorized ProVia Distributor Spotlight (Windows & Siding) */}
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange">
              <Award aria-hidden="true" className="size-4" />
              Authorized ProVia Distributor
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Professional-Class ProVia Windows &amp; Siding for Central PA Homes
            </h2>
            <p className="mt-4 text-base leading-7 text-white/85 sm:text-lg">
              We don&apos;t install flimsy builder-grade vinyl. As an{" "}
              <strong className="text-white">Authorized ProVia Distributor</strong>, we bring
              ProVia&apos;s flagship replacement windows and super-polymer insulated siding directly
              to Pennsylvania homeowners — backed by precision measurement and honest per-opening
              written pricing.
            </p>
            <ul className="mt-6 space-y-3 text-sm sm:text-base">
              {[
                "ProVia Endure™, Aeris™ wood-clad vinyl & Aspect™ replacement windows",
                "ProVia CedarMAX® continuous EPS foam insulated siding & HeartTech® lap siding",
                "Board & Batten vertical accents, custom exterior trim capping & vented soffit",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-white/90">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-orange" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/exterior/windows/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-orange px-6 font-extrabold text-navy hover:bg-orange-dark"
              >
                Explore ProVia Windows
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/exterior/siding/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-white/80 px-6 font-bold text-white hover:bg-white hover:text-navy"
              >
                Explore ProVia Siding
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-lift">
              <div className="aspect-[4/3] overflow-hidden">
                <Picture photo={productPhotos.windowsGlassCutaway} sizes="(min-width: 1024px) 300px, 100vw" className="block h-full" />
              </div>
              <p className="p-3.5 text-xs font-semibold text-white/90">
                Multi-chamber insulated window frame &amp; warm-edge glass engineering
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-lift">
              <div className="aspect-[4/3] overflow-hidden">
                <Picture photo={productPhotos.sidingInsulatedBacking} sizes="(min-width: 1024px) 300px, 100vw" className="block h-full" />
              </div>
              <p className="p-3.5 text-xs font-semibold text-white/90">
                Contoured rigid EPS foam thermal backing behind cedar-grain siding
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real With vs. Without Gutter Protection Proof */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">
              Real Pennsylvania Home Comparison
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
              Without Gutter Protection vs. With Micro-Mesh Gutter Protection
            </h2>
            <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
              Open gutters pack with wet leaves, pine needles, and roof grit — overflowing onto
              fascia boards and foundations. Stainless micro-mesh gutter protection keeps debris out
              so rainwater flows straight to your downspouts all year long.
            </p>
            <div className="mt-6">
              <AnswerBlock>
                <strong>{brand.dba}</strong> is a registered Pennsylvania residential contractor (PA
                HIC #{brand.hic}) serving {serviceAreaListLower}. Call{" "}
                <a className="font-bold text-navy underline" href={`tel:${brand.phoneTel}`}>
                  {brand.phoneDisplay}
                </a>{" "}
                ({brand.hours}) for a free written estimate.
              </AnswerBlock>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/exterior/gutter-protection/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-navy px-6 font-bold text-white hover:bg-navy-deep"
              >
                See Gutter Protection Details
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a
                href="#estimate"
                className="inline-flex h-12 items-center justify-center rounded-lg border-2 border-navy px-6 font-bold text-navy hover:bg-navy hover:text-white"
              >
                Request Free Inspection
              </a>
            </div>
          </div>
          <div>
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
              <div className="grid grid-cols-2 bg-navy text-center text-xs font-extrabold uppercase tracking-wider text-white">
                <span className="border-r border-white/20 py-2.5 text-orange">Without Protection</span>
                <span className="py-2.5 text-emerald-300">With Gutter Protection</span>
              </div>
              <Picture
                photo={productPhotos.gutterProtectionComparison}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="block w-full"
              />
            </div>
            <p className="mt-2.5 text-xs text-muted">
              Left: Clogged, overflowing open gutter staining the fascia. Right: Same roof edge protected with stainless micro-mesh gutter protection.
            </p>
          </div>
        </div>
      </section>

      <GoogleReviewSection />

      {/* 4-Step Process */}
      <section className="bg-sand">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
          <SectionHeading
            eyebrow="Simple, Transparent Process"
            title="From first call to written estimate — zero sales gimmicks"
            intro="We inspect your house in person and put every material and line item on paper before anything is scheduled."
          />
          <div className="mt-10">
            <Steps />
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#estimate"
              className="inline-flex h-13 items-center justify-center rounded-lg bg-orange px-6 text-base font-extrabold text-navy hover:bg-orange-dark"
            >
              Start My Free Estimate
            </a>
            <a
              href={`tel:${brand.phoneTel}`}
              className="inline-flex h-13 items-center justify-center gap-2 rounded-lg border-2 border-navy px-6 text-base font-bold text-navy hover:bg-navy hover:text-white"
            >
              <Phone aria-hidden="true" className="size-4" />
              Call {brand.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {/* Where We Work */}
      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
          <SectionHeading
            eyebrow="Where We Work"
            title="Serving homeowners across seven Central Pennsylvania counties"
            intro="Based in Mechanicsburg, PA — providing free on-site estimates 7 days a week across Adams, Cumberland, Franklin, York, Dauphin, Lancaster, and Lebanon counties."
          />
          <div className="mt-10">
            <CountyCards />
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-2 text-[15px] text-muted">
            <ShieldCheck aria-hidden="true" className="size-4 text-rust" />
            Looking for your town?{" "}
            <Link href="/where-we-work/" className="font-bold text-navy underline underline-offset-4">
              Browse all communities we serve
            </Link>{" "}
            or{" "}
            <Link href="/sitemap/" className="font-bold text-navy underline underline-offset-4">
              view the full sitemap
            </Link>
            .
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-3xl px-4 py-16 lg:py-20">
        <SectionHeading align="center" eyebrow="FAQ" title="Common questions from Pennsylvania homeowners" />
        <FaqList faqs={faqs} openFirst />
      </section>

      <PageCta
        heading="Ready for a straight written quote on your home?"
        body="Tell us your project and ZIP code or call (717) 804-0990. We inspect in person and put every detail in writing."
        estimateHref="#estimate"
      />
    </main>
  );
}
