import { Clock, FileText, Phone, ShieldCheck } from "lucide-react";
import { brand, type ServiceSlug } from "@/content/brand";
import { QuoteForm } from "@/components/quote-form";
import { cn } from "@/lib/utils";

export function EstimateCard({
  title = "Get Your Free Written Estimate",
  intro = "Pick your project and ZIP code below. We inspect the home in person and put every line item in writing.",
  idPrefix = "estimate-form",
  defaultService = "roofing",
  lockService = false,
  town,
  county,
  ctaLabel,
  className,
}: {
  title?: string;
  intro?: string;
  idPrefix?: string;
  contained?: boolean;
  eager?: boolean;
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
  ctaLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-line bg-white p-5 text-ink shadow-lift sm:p-6", className)}>
      <h2 className="text-2xl font-extrabold leading-tight text-navy">{title}</h2>
      <p className="mt-1.5 text-[14px] leading-6 text-muted">{intro}</p>
      <div className="mt-4">
        <QuoteForm
          idPrefix={idPrefix}
          defaultService={defaultService}
          lockService={lockService}
          town={town}
          county={county}
          ctaLabel={ctaLabel}
        />
      </div>
    </div>
  );
}

/** Upgraded hero card for inner pages: captures leads immediately above the fold. */
export function QuickEstimate({
  title = "Get Your Free Written Estimate",
  defaultService = "roofing",
  lockService = false,
  town,
  county,
  ctaLabel,
}: {
  title?: string;
  points?: string[];
  estimateHref?: string;
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 text-ink shadow-lift sm:p-6">
      <p className="text-xl font-extrabold leading-tight tracking-tight text-navy sm:text-2xl">{title}</p>
      <p className="mt-1 text-xs font-medium text-muted">
        In-person inspection · Line-by-line written price · Zero obligation
      </p>
      <div className="mt-4">
        <QuoteForm
          idPrefix="hero-quote"
          defaultService={defaultService}
          lockService={lockService}
          town={town}
          county={county}
          ctaLabel={ctaLabel}
          compact
        />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
        <span>{brand.hours}</span>
        <a href={`tel:${brand.phoneTel}`} className="inline-flex items-center gap-1 font-bold text-navy hover:text-rust">
          <Phone aria-hidden="true" className="size-3.5 text-rust" />
          {brand.phoneDisplay}
        </a>
      </div>
    </div>
  );
}

export function EstimateSection({
  heading,
  body,
  defaultService = "roofing",
  lockService = false,
  town,
  county,
}: {
  heading: string;
  body: string;
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
}) {
  return (
    <section id="estimate" className="scroll-mt-24 bg-sand">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1fr_1.05fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">Free on-site estimate</p>
          <h2 className="mt-3 text-3xl leading-tight text-navy sm:text-4xl">{heading}</h2>
          <p className="mt-4 text-lg leading-8 text-muted">{body}</p>
          <ol className="mt-6 space-y-4">
            {[
              ["Pick your service & ZIP", "Takes under 30 seconds — no long forms or pushy scripts."],
              ["We inspect the home in person", "Measurements, photos, and honest options for your house."],
              ["You get a clear written quote", "Line-by-line scope and price before anything is scheduled."],
            ].map(([stepTitle, text], index) => (
              <li key={stepTitle} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                  {index + 1}
                </span>
                <span>
                  <span className="block font-bold text-navy">{stepTitle}</span>
                  <span className="block text-[15px] text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
              <ShieldCheck aria-hidden="true" className="size-4 text-rust" />
              PA HIC #{brand.hic}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
              <FileText aria-hidden="true" className="size-4 text-rust" />
              Written scope
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
              <Clock aria-hidden="true" className="size-4 text-rust" />
              9 AM–8 PM, 7 days
            </span>
          </div>
          <a
            href={`tel:${brand.phoneTel}`}
            className="mt-7 inline-flex h-13 items-center gap-2 rounded-lg border-2 border-navy px-5 font-bold text-navy hover:bg-navy hover:text-white"
          >
            <Phone aria-hidden="true" className="size-4" />
            Or call {brand.phoneDisplay}
          </a>
        </div>
        <EstimateCard
          idPrefix="estimate-section-form"
          title="Request your free estimate"
          defaultService={defaultService}
          lockService={lockService}
          town={town}
          county={county}
        />
      </div>
    </section>
  );
}
