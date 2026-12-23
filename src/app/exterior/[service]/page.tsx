import { GoogleReviewSection } from "@/components/google-review";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, CheckCircle2, Phone } from "lucide-react";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { EstimateSection, QuickEstimate } from "@/components/estimate-card";
import { HeroActions, PageHero } from "@/components/page-hero";
import { Picture } from "@/components/picture";
import { SectionHeading } from "@/components/section-heading";
import { CountyCards, ServiceCards } from "@/components/sections";
import { TrustSignals } from "@/components/trust-signals";
import { brand, serviceOrder, socialImage, type ServiceSlug } from "@/content/brand";
import { serviceAreaListLower } from "@/content/service-area";
import { productPhotos, serviceGallery, servicePhoto } from "@/content/media";
import { servicePages } from "@/content/service-pages";
import { breadcrumbNode, faqNode, serviceNode } from "@/lib/schema";

export function generateStaticParams() {
  return serviceOrder.map((service) => ({ service }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string }>;
}): Promise<Metadata> {
  const { service } = await params;
  const page = servicePages[service as ServiceSlug];
  if (!page) return {};
  const canonical = `/exterior/${page.slug}/`;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      siteName: brand.dba,
      url: `${brand.url}${canonical}`,
      images: [socialImage],
    },
    alternates: { canonical },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;
  const page = servicePages[service as ServiceSlug];
  if (!page) notFound();
  const photo = servicePhoto[page.slug];
  const gallery = serviceGallery[page.slug];
  const isGutterProtection = page.slug === "gutter-protection";

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Exterior Services", path: "/exterior/" },
    { name: page.label, path: `/exterior/${page.slug}/` },
  ];

  return (
    <main>
      <JsonLd data={breadcrumbNode(crumbs)} />
      <JsonLd data={faqNode(page.faqs)} />
      <JsonLd
        data={serviceNode({
          name: page.label,
          serviceType: page.label,
          url: `${brand.url}/exterior/${page.slug}/`,
          description: page.metaDescription,
          areaName: `${serviceAreaListLower}, Pennsylvania`,
        })}
      />

      <PageHero
        photo={photo}
        crumbs={crumbs}
        eyebrow={page.badge ?? `Central PA ${page.label} · PA HIC #${brand.hic}`}
        title={
          <>
            {page.heroTitle}{" "}
            <span className="text-orange">{page.heroHighlight}</span>
          </>
        }
        sub={page.lede}
        actions={
          <HeroActions
            estimateHref="#estimate"
            estimateLabel={`Get My Free ${page.label} Quote`}
            phoneDisplay={brand.phoneDisplay}
            phoneTel={brand.phoneTel}
          />
        }
        checks={[
          "Free on-site inspection",
          `PA HIC #${brand.hic}`,
          "9 AM–8 PM, 7 days",
        ]}
        aside={
          <QuickEstimate
            title={`Free ${page.label} Estimate`}
            defaultService={page.slug}
            lockService
          />
        }
      />

      <TrustSignals />

      {/* Product Highlights Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:py-20">
        {(page.slug === "windows" || page.slug === "siding") && (
          <div className="mb-10 flex flex-col gap-3 rounded-2xl border border-navy/15 bg-navy px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Award aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-orange" />
              <div>
                <p className="text-sm font-extrabold uppercase tracking-wider text-orange">
                  Custom-Measured &amp; Installed Right
                </p>
                <p className="mt-0.5 text-sm text-white/90 sm:text-base">
                  {page.slug === "windows"
                    ? "We measure each window opening and list its price in your free written quote."
                    : "We measure your walls and price siding and trim line by line in your free written quote."}
                </p>
              </div>
            </div>
            <a
              href="#estimate"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-orange px-5 text-sm font-extrabold text-navy hover:bg-orange-dark"
            >
              Request My Free Quote
            </a>
          </div>
        )}

        <SectionHeading
          eyebrow={`Why Homeowners Choose Us for ${page.label}`}
          title={page.h1}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {page.highlights.map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <CheckCircle2 aria-hidden="true" className="size-6 text-rust" />
              <h3 className="mt-4 text-lg font-extrabold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
            </div>
          ))}
        </div>

        {/* Product Visual Showcase */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {gallery.map((img) => (
            <figure key={img.webp} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="aspect-[4/3] overflow-hidden bg-paper">
                <Picture
                  photo={img}
                  sizes="(min-width: 768px) 420px, 100vw"
                  className="block h-full"
                />
              </div>
              <figcaption className="p-4 text-xs leading-5 text-muted">{img.alt}</figcaption>
            </figure>
          ))}
        </div>

        {isGutterProtection && (
          <div className="mt-12 overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
            <div className="grid grid-cols-2 bg-navy text-center text-xs font-extrabold uppercase tracking-wider text-white sm:text-sm">
              <span className="border-r border-white/20 py-3 text-orange">Without Gutter Protection</span>
              <span className="py-3 text-emerald-300">With Stainless Micro-Mesh Gutter Protection</span>
            </div>
            <Picture
              photo={productPhotos.gutterProtectionComparison}
              sizes="(min-width: 1024px) 1100px, 100vw"
              className="block w-full"
            />
            <p className="bg-paper px-5 py-3 text-xs text-muted">
              Real Pennsylvania home comparison: left shows wet leaves clogging and streaking an open gutter; right shows the exact same roofline protected with stainless micro-mesh gutter protection.
            </p>
          </div>
        )}
      </section>

      {/* Deep Copy + Sidebar */}
      <div className="mx-auto grid max-w-7xl gap-12 border-t border-line px-4 py-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:py-20">
        <div className="min-w-0 max-w-3xl">
          <article data-unique="true" className="prose-rb">
            <h2>What to expect from your {page.label.toLowerCase()} project</h2>
            {page.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 60)}>{paragraph}</p>
            ))}
          </article>

          <div className="mt-12">
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
              {page.label} FAQs
            </h2>
            <FaqList faqs={page.faqs} openFirst />
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-line bg-sand p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-rust">Direct Line</p>
            <p className="mt-2 text-xl font-extrabold text-navy">Prefer to speak with us?</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Call us 7 days a week ({brand.hours}) to schedule your free on-site {page.label.toLowerCase()} inspection.
            </p>
            <a
              href={`tel:${brand.phoneTel}`}
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-lg bg-navy font-bold text-white hover:bg-navy-deep"
            >
              <Phone aria-hidden="true" className="size-4" />
              {brand.phoneDisplay}
            </a>
            <p className="mt-3 text-center text-xs text-muted">
              PA HIC #{brand.hic} · {brand.locality}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <p className="text-sm font-extrabold text-navy">Explore other services</p>
            <ul className="mt-3 space-y-2 text-sm">
              {serviceOrder
                .filter((s) => s !== page.slug)
                .map((s) => (
                  <li key={s}>
                    <Link href={`/exterior/${s}/`} className="font-semibold text-navy underline decoration-line underline-offset-4 hover:text-rust">
                      {servicePages[s].label} →
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </aside>
      </div>

      {page.slug === "roofing" ? (
        <section className="mx-auto max-w-7xl px-4 pb-14">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-rust">
                Instant Satellite Roof Estimator
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-navy">
                See your roof&apos;s estimated price range in under 30 seconds
              </h2>
              <p className="mt-1 text-sm text-muted">
                Enter your address for a satellite measurement and architectural shingle price range before we visit.
              </p>
            </div>
            <Link
              href="/roof-estimator/"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-orange px-6 text-sm font-extrabold text-navy shadow-sm hover:bg-orange-dark"
            >
              Try Our Instant Satellite Roof Estimator →
            </Link>
          </div>
        </section>
      ) : null}

      <GoogleReviewSection />

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
          <SectionHeading
            eyebrow="Where We Work"
            title={`${page.label} across seven Central Pennsylvania counties`}
          />
          <div className="mt-10">
            <CountyCards />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 lg:py-20">
        <SectionHeading eyebrow="More Exterior Services" title="Other upgrades for your house" />
        <div className="mt-10">
          <ServiceCards exclude={page.slug} />
        </div>
      </section>

      <EstimateSection
        heading={`Get your free ${page.label.toLowerCase()} estimate`}
        body="Send your project details and ZIP code. We inspect in person and put every line item in writing before anything is scheduled."
        defaultService={page.slug}
        lockService
      />

      <PageCta
        heading={`Ready for a straight written quote on ${page.label.toLowerCase()}?`}
        body="Call (717) 804-0990 or complete our 30-second form to schedule your free on-site inspection."
        estimateHref="#estimate"
      />
    </main>
  );
}
