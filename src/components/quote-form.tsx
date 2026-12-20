"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Lock, Phone, ShieldCheck } from "lucide-react";
import { brand, type ServiceSlug } from "@/content/brand";

type ProjectOption = { value: string; label: string };

const SERVICE_LABELS: Record<ServiceSlug, string> = {
  roofing: "Roofing",
  "gutter-protection": "Gutter Protection",
  windows: "Windows & Doors",
  siding: "Siding",
  gutters: "Seamless Gutters",
};

const NEED_OPTIONS: Record<ServiceSlug, ProjectOption[]> = {
  roofing: [
    { value: "Full Roof Replacement", label: "Full Roof Replacement" },
    { value: "Storm / Hail Inspection", label: "Storm or Hail Inspection" },
    { value: "Metal Roofing", label: "Metal Roofing" },
    { value: "Not Sure Yet", label: "Not Sure — Need Inspection" },
  ],
  "gutter-protection": [
    { value: "Gutter Protection on Existing Gutters", label: "Gutter Protection Only" },
    { value: "New Seamless Gutters + Gutter Protection", label: "Seamless Gutters + Protection" },
    { value: "Seamless Gutters Only", label: "Seamless Gutters Only" },
    { value: "Inspection Needed", label: "Not Sure — Inspect My Gutters" },
  ],
  windows: [
    { value: "1-4 Windows", label: "1–4 Windows" },
    { value: "5-9 Windows", label: "5–9 Windows" },
    { value: "10+ Windows", label: "10+ Windows" },
    { value: "Windows & Doors", label: "Windows + Exterior Doors" },
  ],
  siding: [
    { value: "Full Home Siding Replacement", label: "Full Home Siding" },
    { value: "ProVia Insulated Siding (CedarMAX)", label: "Insulated Siding Upgrade" },
    { value: "Board & Batten / Trim Accent", label: "Board & Batten + Trim" },
    { value: "Storm Damage / Partial Siding", label: "Storm Damage / Partial" },
  ],
  gutters: [
    { value: "Full Seamless Gutter Replacement", label: "Full Seamless Gutters" },
    { value: "Seamless Gutters + Gutter Protection", label: "Gutters + Gutter Protection" },
    { value: "Downspouts & Drainage Fix", label: "Downspouts / Overflow Fix" },
    { value: "Inspection Needed", label: "Not Sure — Need Inspection" },
  ],
};

export function QuoteForm({
  defaultService = "roofing",
  lockService = false,
  town,
  county,
  ctaLabel,
  idPrefix = "quote-form",
  compact = false,
}: {
  defaultService?: ServiceSlug;
  lockService?: boolean;
  town?: string;
  county?: string;
  ctaLabel?: string;
  idPrefix?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [service, setService] = useState<ServiceSlug>(defaultService);
  const [projectNeed, setProjectNeed] = useState<string>(NEED_OPTIONS[defaultService][0].value);
  const [zip, setZip] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [smsConsent, setSmsConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tracking, setTracking] = useState<Record<string, string>>({});

  useEffect(() => {
    setProjectNeed(NEED_OPTIONS[service][0].value);
  }, [service]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];
    const found: Record<string, string> = {
      landing_page: window.location.pathname,
      referrer: document.referrer || "",
    };
    for (const k of keys) {
      const v = params.get(k);
      if (v) found[k] = v;
    }
    setTracking(found);
  }, []);

  function handleStep1Next(e: React.FormEvent) {
    e.preventDefault();
    const cleanZip = zip.replace(/\D/g, "");
    if (cleanZip.length !== 5) {
      setError("Please enter a valid 5-digit Pennsylvania ZIP code.");
      return;
    }
    setError(null);
    setZip(cleanZip);
    setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (!name.trim() || name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (cleanPhone.length < 10) {
      setError("Please enter a 10-digit phone number so we can reach you.");
      return;
    }
    setError(null);
    setSubmitting(true);

    const payload = {
      service,
      serviceLabel: SERVICE_LABELS[service],
      projectNeed,
      zip,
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
      {/* Progress indicator */}
      <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted">
        <span className={step === 1 ? "text-navy" : "text-rust"}>
          Step {step} of 2 · {step === 1 ? "Project Details" : "Where to Send Your Quote"}
        </span>
        <span className="inline-flex items-center gap-1 text-navy">
          <Lock aria-hidden="true" className="size-3.5 text-rust" />
          No obligation
        </span>
      </div>
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-paper">
        <div
          className="h-full rounded-full bg-orange transition-all duration-300"
          style={{ width: step === 1 ? "50%" : "100%" }}
        />
      </div>

      {step === 1 ? (
        <form onSubmit={handleStep1Next} className="space-y-4" noValidate>
          {!lockService && (
            <div>
              <label className="block text-sm font-bold text-navy">1. What can we help you with?</label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(SERVICE_LABELS) as ServiceSlug[]).map((slug) => {
                  const active = service === slug;
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setService(slug)}
                      className={`rounded-lg border px-2.5 py-2.5 text-left text-xs font-bold transition sm:text-[13px] ${
                        active
                          ? "border-navy bg-navy text-white shadow-sm"
                          : "border-line bg-paper text-navy hover:border-navy/40 hover:bg-white"
                      }`}
                    >
                      {SERVICE_LABELS[slug]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-navy">
              {lockService ? "1. Tell us about your project" : "2. What best describes your project?"}
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {NEED_OPTIONS[service].map((opt) => {
                const active = projectNeed === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setProjectNeed(opt.value)}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition sm:text-[13px] ${
                      active
                        ? "border-orange bg-orange/15 text-navy ring-1 ring-orange"
                        : "border-line bg-white text-ink hover:border-navy/40"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-zip`} className="block text-sm font-bold text-navy">
              {lockService ? "2. Your Pennsylvania ZIP code" : "3. Your Pennsylvania ZIP code"}
            </label>
            <input
              id={`${idPrefix}-zip`}
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              placeholder="e.g. 17055"
              value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
              className="mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-3.5 text-base font-semibold text-navy placeholder:text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
              required
            />
          </div>

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p> : null}

          <button
            type="submit"
            className="flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-orange px-5 text-base font-extrabold text-navy shadow-sm transition hover:bg-orange-dark"
          >
            Continue to Free Quote
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>

          {!compact && (
            <p className="flex items-center justify-center gap-2 text-xs text-muted">
              <ShieldCheck aria-hidden="true" className="size-4 text-rust" />
              Written line-by-line scope · PA HIC #{brand.hic}
            </p>
          )}
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-xs">
            <span className="font-semibold text-navy">
              <CheckCircle2 aria-hidden="true" className="mr-1 inline size-4 text-rust" />
              {SERVICE_LABELS[service]} · {projectNeed} · ZIP {zip}
            </span>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="font-bold text-rust underline underline-offset-2"
            >
              Edit
            </button>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-name`} className="block text-sm font-bold text-navy">
              Full Name *
            </label>
            <input
              id={`${idPrefix}-name`}
              type="text"
              autoComplete="name"
              placeholder="Jane Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3.5 text-base text-navy placeholder:text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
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
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3.5 text-base text-navy placeholder:text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
                required
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-email`} className="block text-sm font-bold text-navy">
                Email (optional)
              </label>
              <input
                id={`${idPrefix}-email`}
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3.5 text-base text-navy placeholder:text-muted/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs leading-5 text-muted">
            <input
              type="checkbox"
              checked={smsConsent}
              onChange={(e) => setSmsConsent(e.target.checked)}
              className="mt-0.5 size-4 rounded border-line text-navy focus:ring-navy"
            />
            <span>
              Optional: Text me updates about my estimate. Msg &amp; data rates may apply. Reply STOP to opt out. Not required to get an estimate. See{" "}
              <a href="/privacy/" className="underline">Privacy</a> &amp;{" "}
              <a href="/terms/" className="underline">Terms</a>.
            </span>
          </label>

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-orange px-5 text-base font-extrabold text-navy shadow-sm transition hover:bg-orange-dark disabled:opacity-60"
          >
            {submitting ? "Sending Request…" : finalCta}
            {!submitting && <ArrowRight aria-hidden="true" className="size-4" />}
          </button>

          <p className="text-center text-xs text-muted">
            Prefer to talk now?{" "}
            <a href={`tel:${brand.phoneTel}`} className="inline-flex items-center gap-1 font-bold text-navy underline decoration-orange decoration-2 underline-offset-2">
              <Phone aria-hidden="true" className="size-3" />
              {brand.phoneDisplay}
            </a>
          </p>
        </form>
      )}
    </div>
  );
}
