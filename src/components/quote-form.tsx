import { Phone } from "lucide-react";
import { LeapForm } from "@/components/leap-form";
import { brand, type ServiceSlug } from "@/content/brand";

type QuoteFormProps = {
  idPrefix?: string;
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
  ctaLabel?: string;
  compact?: boolean;
};

export function QuoteForm({ idPrefix = "quote" }: QuoteFormProps) {
  return (
    <div id={idPrefix} className="w-full">
      <LeapForm />
      <a
        href={`tel:${brand.phoneTel}`}
        className="mt-3 flex items-center justify-center gap-1 text-xs font-bold text-navy hover:text-rust"
      >
        <Phone aria-hidden="true" className="size-3.5 text-rust" />
        Prefer to talk now? Call {brand.phoneDisplay}
      </a>
    </div>
  );
}
