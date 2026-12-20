import { Breadcrumbs } from "@/components/breadcrumbs";
import { CheckList } from "@/components/check-list";
import { Picture } from "@/components/picture";
import type { Photo } from "@/content/media";
import { cn } from "@/lib/utils";

export function PageHero({
  photo,
  eyebrow,
  title,
  sub,
  actions,
  checks,
  aside,
  crumbs,
  meta,
  compact = false,
}: {
  photo: Photo;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  actions?: React.ReactNode;
  checks?: string[];
  aside?: React.ReactNode;
  crumbs?: { name: string; path: string }[];
  meta?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className={cn("hero-grid bg-paper", !aside && "hero-solo")}>
      <div className="hero-media relative overflow-hidden bg-navy">
        <Picture
          photo={photo}
          priority
          sizes="100vw"
          className="absolute inset-0"
          imgClassName="opacity-90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(100deg,rgb(1_20_51/0.93)_0%,rgb(2_31_77/0.84)_48%,rgb(2_31_77/0.52)_100%)]"
        />
      </div>
      <div
        className={cn(
          "hero-copy relative z-10 text-white",
          compact ? "py-7 sm:py-12" : "py-6 sm:py-12 lg:py-16",
        )}
      >
        {crumbs ? (
          <div className="mb-5">
            <Breadcrumbs items={crumbs} tone="light" />
          </div>
        ) : null}
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[13px] font-semibold text-white">
            <span aria-hidden="true" className="size-2 rounded-full bg-orange" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-3 text-[1.95rem] leading-[1.08] sm:text-5xl lg:text-[3.25rem]">{title}</h1>
        {sub ? <p className="mt-3 max-w-2xl text-base leading-7 text-white/90 sm:mt-4 sm:text-lg sm:leading-8">{sub}</p> : null}
        {actions ? <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:gap-3">{actions}</div> : null}
        {checks ? <CheckList className="mt-5 sm:mt-6" items={checks} /> : null}
        {meta ? <div className="mt-6 text-sm text-white/75">{meta}</div> : null}
      </div>
      {aside ? <div className="hero-aside relative z-10 pb-6 pt-2 sm:py-6 lg:py-12">{aside}</div> : null}
    </section>
  );
}

export function HeroActions({
  estimateHref = "#estimate",
  estimateLabel = "Get a Free Estimate",
  phoneDisplay,
  phoneTel,
}: {
  estimateHref?: string;
  estimateLabel?: string;
  phoneDisplay: string;
  phoneTel: string;
}) {
  return (
    <>
      <a
        href={estimateHref}
        className="flex h-14 items-center justify-center rounded-lg bg-orange px-7 text-lg font-extrabold text-navy shadow-sm hover:bg-orange-dark"
      >
        {estimateLabel}
      </a>
      <a
        href={`tel:${phoneTel}`}
        className="flex h-14 items-center justify-center rounded-lg border-2 border-white bg-white/10 px-7 text-lg font-bold text-white hover:bg-white hover:text-navy"
      >
        Call {phoneDisplay}
      </a>
    </>
  );
}
