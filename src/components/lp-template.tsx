import { Award, CheckCircle2, Clock, FileText, MapPin, Phone, ShieldCheck } from "lucide-react";
import { FaqList } from "@/components/faq-list";
import { Picture } from "@/components/picture";
import { QuoteForm } from "@/components/quote-form";
import { GoogleRatingBadge, GoogleReviewSection } from "@/components/google-review";
import { brand, type ServiceSlug } from "@/content/brand";
import { productPhotos, type Photo } from "@/content/media";
import { serviceAreaCounties } from "@/content/service-area";

export type LpConfig = {
  service: ServiceSlug;
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  subheadline: string;
  checks: string[];
  formTitle: string;
  formCta: string;
  heroPhoto: Photo;
  isProVia?: boolean;
  showWithVsWithout?: boolean;
  highlightsEyebrow: string;
  highlightsTitle: string;
  highlights: { title: string; body: string }[];
  galleryTitle: string;
  gallery: Photo[];
  faqs: { q: string; a: string }[];
  finalCtaHeading: string;
  finalCtaBody: string;
};

export function LpTemplate({ config }: { config: LpConfig }) {
  return (
    <div className="flex min-h-screen flex-col bg-white pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/brand/rb-combined-logo-transparent-600.png"
              srcSet="/brand/rb-combined-logo-transparent-600.png 600w, /brand/rb-combined-logo-transparent-1200.png 1200w"
              alt={brand.dba}
              width={600}
              height={152}
              className="h-9 w-auto sm:h-11"
            />
            <span className="hidden rounded-full bg-paper px-2.5 py-1 text-xs font-bold text-navy sm:inline-block">
              PA HIC #{brand.hic}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs font-semibold text-muted md:inline-flex">
              <Clock aria-hidden="true" className="size-3.5 text-rust" />
              9 AM–8 PM, 7 Days
            </span>
            <a
              href={`tel:${brand.phoneTel}`}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-extrabold text-white shadow-sm hover:bg-navy-deep sm:px-5 sm:text-base"
            >
              <Phone aria-hidden="true" className="size-4 text-orange" />
              {brand.phoneDisplay}
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0">
          <Picture
            photo={config.heroPhoto}
            priority
            sizes="100vw"
            className="absolute inset-0"
            imgClassName="opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(100deg,rgb(1_20_51/0.95)_0%,rgb(2_31_77/0.88)_55%,rgb(2_31_77/0.72)_100%)]"
          />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange">
              <span aria-hidden="true" className="size-2 rounded-full bg-orange" />
              {config.eyebrow}
            </p>
            <h1 className="mt-4 text-3xl font-extrabold leading-[1.1] sm:text-5xl">
              {config.headline}{" "}
              <span className="text-orange">{config.headlineAccent}</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/90 sm:text-lg">
              {config.subheadline}
            </p>
            <ul className="mt-6 space-y-2.5 text-sm font-semibold text-white sm:text-base">
              {config.checks.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-orange" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/80">
              <span>PA HIC #{brand.hic}</span>
              <span>·</span>
              <span>Serving 7 Central PA Counties</span>
              <span>·</span>
              <span>{brand.hours}</span>
            </div>
            <div className="mt-5">
              <GoogleRatingBadge dark />
            </div>
          </div>

          <div id="estimate" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 text-ink shadow-lift sm:p-6">
            <h2 className="text-xl font-extrabold text-navy sm:text-2xl">{config.formTitle}</h2>
            <p className="mt-1 text-xs font-medium text-muted">
              Takes 15 seconds · Free in-person inspection · Straight written price
            </p>
            <div className="mt-4">
              <QuoteForm
                idPrefix={`lp-${config.service}-form`}
                defaultService={config.service}
                lockService
                ctaLabel={config.formCta}
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Credentials" className="border-b border-line bg-paper">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: `PA HIC #${brand.hic}`, sub: "Registered PA Contractor" },
            {
              icon: config.isProVia ? Award : FileText,
              title: config.isProVia ? "Authorized ProVia Distributor" : "Written Line-by-Line Quotes",
              sub: config.isProVia ? "Professional-class ProVia products" : "Clear scope before work starts",
            },
            { icon: Clock, title: "Open 7 Days a Week", sub: "9 AM to 8 PM across Central PA" },
            { icon: MapPin, title: "Mechanicsburg, PA Base", sub: "Serving 7 Central PA counties" },
          ].map(({ icon: Icon, title, sub }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-rust shadow-card">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-navy">{title}</span>
                <span className="hidden text-xs text-muted sm:block">{sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {config.isProVia && (
        <section className="mx-auto max-w-7xl px-4 pt-12">
          <div className="flex flex-col gap-3 rounded-2xl bg-navy px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Award aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-orange" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-orange">
                  Authorized ProVia Distributor
                </p>
                <p className="mt-0.5 text-sm text-white/90 sm:text-base">
                  Roof &amp; Beyond Home Solutions installs genuine ProVia professional-class products — custom-measured and backed by a clear written scope.
                </p>
              </div>
            </div>
            <a
              href="#estimate"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-orange px-5 text-sm font-extrabold text-navy hover:bg-orange-dark"
            >
              Get My ProVia Quote
            </a>
          </div>
        </section>
      )}

      {config.showWithVsWithout && (
        <section className="mx-auto max-w-7xl px-4 pt-12">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
            <div className="grid grid-cols-2 bg-navy text-center text-xs font-extrabold uppercase tracking-wider text-white sm:text-sm">
              <span className="border-r border-white/20 py-3 text-orange">Without Gutter Protection</span>
              <span className="py-3 text-emerald-300">With Stainless Micro-Mesh Gutter Protection</span>
            </div>
            <Picture
              photo={productPhotos.gutterProtectionComparison}
              sizes="(min-width: 1024px) 1200px, 100vw"
              className="block w-full"
            />
            <p className="bg-paper px-5 py-3 text-xs text-muted">
              Real Pennsylvania home comparison: left shows clogged, overflowing wet leaves staining the gutter; right shows the same roofline protected with stainless micro-mesh gutter protection.
            </p>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-14 lg:py-18">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">{config.highlightsEyebrow}</p>
        <h2 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{config.highlightsTitle}</h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {config.highlights.map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <CheckCircle2 aria-hidden="true" className="size-6 text-rust" />
              <h3 className="mt-3 text-lg font-extrabold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-14 text-2xl font-extrabold text-navy">{config.galleryTitle}</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {config.gallery.map((img) => (
            <figure key={img.webp} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="aspect-[4/3] overflow-hidden bg-paper">
                <Picture photo={img} sizes="(min-width: 768px) 420px, 100vw" className="block h-full" />
              </div>
              <figcaption className="p-4 text-xs leading-5 text-muted">{img.alt}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-sand py-14 lg:py-18">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">How It Works</p>
          <h2 className="mt-2 text-3xl font-extrabold text-navy">Three straight steps — zero pressure</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["01", "Request your free inspection", "Fill out the 30-second form above or call (717) 804-0990 any day between 9 AM and 8 PM."],
              ["02", "In-person measurement & options", "We inspect your home in person, show product options clearly, and answer every question."],
              ["03", "Line-by-line written quote", "You get a clear price on paper with zero obligation — nothing starts until you approve."],
            ].map(([num, title, body]) => (
              <li key={num} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <span className="inline-grid size-11 place-items-center rounded-xl bg-navy text-base font-extrabold text-white">
                  {num}
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-10">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">Central Pennsylvania Service Area</p>
          <h2 className="mt-2 text-2xl font-extrabold text-navy">Serving homeowners across seven PA counties</h2>
          <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
            {serviceAreaCounties.map((c) => (
              <li
                key={c.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-navy shadow-sm"
              >
                <MapPin aria-hidden="true" className="size-3.5 text-rust" />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <GoogleReviewSection />

      <section className="mx-auto max-w-3xl px-4 py-14 lg:py-18">
        <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-rust">FAQ</p>
        <h2 className="mt-2 text-center text-3xl font-extrabold text-navy">Common Questions</h2>
        <div className="mt-6">
          <FaqList faqs={config.faqs} openFirst />
        </div>
      </section>

      <section className="bg-navy py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-3xl font-extrabold sm:text-4xl">{config.finalCtaHeading}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-white/85 sm:text-lg">{config.finalCtaBody}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="#estimate"
              className="inline-flex h-13 items-center justify-center rounded-lg bg-orange px-7 text-base font-extrabold text-navy hover:bg-orange-dark"
            >
              {config.formCta}
            </a>
            <a
              href={`tel:${brand.phoneTel}`}
              className="inline-flex h-13 items-center justify-center gap-2 rounded-lg border-2 border-white px-7 text-base font-bold text-white hover:bg-white hover:text-navy"
            >
              <Phone aria-hidden="true" className="size-4" />
              Call {brand.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-navy-deep py-6 text-center text-xs text-white/75">
        <div className="mx-auto max-w-7xl px-4">
          <p>{brand.dbaLine} · Serving Central PA from {brand.locality}</p>
          <p className="mt-2 space-x-4">
            <a href="/privacy/" className="underline hover:text-white">Privacy Policy</a>
            <a href="/terms/" className="underline hover:text-white">Terms of Service</a>
          </p>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 py-2.5 shadow-lift backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5">
          <a
            href={`tel:${brand.phoneTel}`}
            className="flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-navy text-sm font-bold text-navy"
          >
            <Phone aria-hidden="true" className="size-4" />
            Call Now
          </a>
          <a
            href="#estimate"
            className="flex h-12 items-center justify-center rounded-lg bg-orange text-sm font-extrabold text-navy shadow-sm"
          >
            Free Quote
          </a>
        </div>
      </div>
    </div>
  );
}
