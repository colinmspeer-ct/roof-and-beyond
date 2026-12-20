"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Phone } from "lucide-react";
import { brand, type ServiceSlug } from "@/content/brand";

const SERVICE_LABELS: Record<ServiceSlug, string> = {
  roofing: "Roofing",
  "gutter-protection": "Gutter Protection",
  windows: "Windows & Doors",
  siding: "Siding",
  gutters: "Seamless Gutters",
};

type QuoteFormProps = {
  idPrefix?: string;
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
  ctaLabel?: string;
  compact?: boolean;
};

function readTracking(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const sp = new URLSearchParams(window.location.search);
  return {
    utm_source: sp.get("utm_source") || "",
    utm_medium: sp.get("utm_medium") || "",
    utm_campaign: sp.get("utm_campaign") || "",
    utm_term: sp.get("utm_term") || "",
    utm_content: sp.get("utm_content") || "",
    gclid: sp.get("gclid") || "",
    fbclid: sp.get("fbclid") || "",
    landing_page: window.location.href,
    referrer: document.referrer || "",
  };
}

export function QuoteForm({
  idPrefix = "quote",
  defaultService = "roofing",
  town,
  county,
  ctaLabel,
}: QuoteFormProps) {
  const router = useRouter();
  const service: ServiceSlug = defaultService;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [smsConsent, setSmsConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tracking, setTracking] = useState<Record<string, string>>({});

  useEffect(() => {
    setTracking(readTracking());
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    setError("");
    setSubmitting(true);

    const payload = {
      service,
      serviceLabel: SERVICE_LABELS[service],
      projectNeed: "Free On-Site Estimate",
      zip: "",
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      smsConsent,
      town: town || "",
      county: county || "",
      submittedAt: new Date().toISOString(),
      ...tracking,
    };

    try {
      const webhook = process.env.NEXT_PUBLIC_GHL_WEBHOOK_URL;
      if (webhook) {
        await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else if (typeof window !== "undefined") {
        window.sessionStorage.setItem("rnb_last_lead", JSON.stringify(payload));
      }
      router.push(`/thank-you/?service=${encodeURIComponent(service)}`);
    } catch {
      setSubmitting(false);
      setError("We could not send the form right now. Please call (717) 804-0990 for an immediate estimate.");
    }
  }

  const finalCta = ctaLabel ?? `Get My Free ${SERVICE_LABELS[service]} Quote`;

  return (
    <div id={idPrefix} className="w-full">
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <label htmlFor={`${idPrefix}-name`} className="block text-sm font-bold text-navy">
            Full Name *
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            className="mt-1 h-12 w-full rounded-lg border border-line bg-white px-4 text-base font-medium text-ink focus:border-navy focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-phone`} className="block text-sm font-bold text-navy">
            Phone Number *
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            autoComplete="tel"
            placeholder="(717) 555-0199"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setError("");
            }}
            className="mt-1 h-12 w-full rounded-lg border border-line bg-white px-4 text-base font-medium text-ink focus:border-navy focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-email`} className="block text-sm font-bold text-navy">
            Email <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 h-12 w-full rounded-lg border border-line bg-white px-4 text-base font-medium text-ink focus:border-navy focus:outline-none"
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs leading-5 text-muted">
          <input
            type="checkbox"
            checked={smsConsent}
            onChange={(e) => setSmsConsent(e.target.checked)}
            className="mt-0.5 size-4 rounded border-line accent-navy"
          />
          <span>
            Yes, text me estimate &amp; scheduling updates from {brand.dba}. Standard carrier rates apply; text STOP anytime.
          </span>
        </label>

        {error ? <p className="text-sm font-semibold text-red-700">{error}</p> : null}

        <button
          type="submit"
          disabled={submitting}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-orange px-6 text-base font-extrabold text-navy shadow-sm transition hover:bg-orange-dark disabled:opacity-60"
        >
          {submitting ? "Sending Request…" : finalCta}
          {!submitting ? <ArrowRight aria-hidden="true" className="size-4" /> : null}
        </button>

        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1 font-semibold text-navy">
            <Lock aria-hidden="true" className="size-3.5 text-rust" />
            Free · No obligation
          </span>
          <a
            href={`tel:${brand.phoneTel}`}
            className="inline-flex items-center gap-1 font-bold text-navy hover:text-rust"
          >
            <Phone aria-hidden="true" className="size-3.5 text-rust" />
            Prefer to talk now? Call {brand.phoneDisplay}
          </a>
        </div>
      </form>
    </div>
  );
}
