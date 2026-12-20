import { QuoteForm } from "@/components/quote-form";
import type { ServiceSlug } from "@/content/brand";

export function EstimateForm({
  defaultService = "roofing",
  lockService = false,
  town,
  county,
  ctaLabel,
  idPrefix = "estimate",
}: {
  short?: boolean;
  idPrefix?: string;
  contained?: boolean;
  eager?: boolean;
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
  ctaLabel?: string;
}) {
  return (
    <QuoteForm
      defaultService={defaultService}
      lockService={lockService}
      town={town}
      county={county}
      ctaLabel={ctaLabel}
      idPrefix={idPrefix}
    />
  );
}
