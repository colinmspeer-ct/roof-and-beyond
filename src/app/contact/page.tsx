import { GoogleReviewSection } from "@/components/google-review";
import type { Metadata } from "next";
import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { EstimateCard } from "@/components/estimate-card";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { TrustSignals } from "@/components/trust-signals";
import { brand, socialImage } from "@/content/brand";
import { serviceAreaCounties, serviceAreaListLower } from "@/content/service-area";
import { productPhotos } from "@/content/media";
import { breadcrumbNode, companyGraph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Contact & Free Estimate",
  description:
    "Request a free written estimate for roofing, gutter protection, ProVia windows, or ProVia siding in Central PA, or call (717) 804-0990.",
  openGraph: {
    title: "Contact & Free Estimate",
    description:
      "Request a free written estimate for roofing, gutter protection, ProVia windows, or ProVia siding in Central PA.",
    siteName: brand.dba,
    images: [socialImage],
  },
  alternates: { canonical: "/contact/" },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact/" },
];

export default function ContactPage() {
  return (
    <main>
      <JsonLd data={breadcrumbNode(crumbs)} />
      <JsonLd data={companyGraph()} />
      <PageHero
        photo={productPhotos.roofingHero}
        crumbs={crumbs}
        compact
        eyebrow={`Free Written Estimate · PA HIC #${brand.hic}`}
        title={
          <>
            Contact <span className="text-orange">{brand.dba}</span>
          </>
        }
        sub={`Schedule your free on-site exterior inspection across ${serviceAreaListLower}. Open 7 days a week from 9 AM to 8 PM.`}
      />
      <TrustSignals />

      <section id="estimate" className="scroll-mt-24 mx-auto max-w-7xl px-4 py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <EstimateCard
            idPrefix="contact-estimate"
            title="Start Your Free Written Estimate"
            intro="Takes 30 seconds. Pick your project and ZIP code and we will reach out promptly to schedule your free inspection."
          />

          <div className="space-y-6">
            <div className="rounded-2xl border border-line bg-navy p-6 text-white shadow-lift">
              <p className="text-xs font-bold uppercase tracking-wider text-orange">Talk With Us Directly</p>
              <a
                href={`tel:${brand.phoneTel}`}
                className="mt-3 flex items-center gap-3 text-3xl font-extrabold text-white hover:text-orange"
              >
                <Phone aria-hidden="true" className="size-7 text-orange" />
                {brand.phoneDisplay}
              </a>
              <p className="mt-3 flex items-center gap-2 text-sm text-white/85">
                <Clock aria-hidden="true" className="size-4 text-orange" />
                {brand.hours}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-white/85">
                <ShieldCheck aria-hidden="true" className="size-4 text-orange" />
                PA HIC #{brand.hic} · {brand.locality}
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-6">
              <h2 className="text-lg font-extrabold text-navy">Central PA Counties We Serve</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {serviceAreaCounties.map((c) => (
                  <li
                    key={c.name}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-navy"
                  >
                    <MapPin aria-hidden="true" className="size-3.5 text-rust" />
                    {c.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <GoogleReviewSection />
    </main>
  );
}
