"use client";

import { useRef, useState } from "react";
import { LeapForm } from "@/components/leap-form";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Phone, ShieldCheck } from "lucide-react";
import { GoogleRatingBadge, GoogleReviewCard } from "@/components/google-review";
import { brand } from "@/content/brand";

const API_BASE =
  process.env.NEXT_PUBLIC_ROOF_ESTIMATOR_API_URL ||
  "https://rnb-roof-estimator.colinmspeer.workers.dev";

type EstimateResult = {
  ok: boolean;
  error?: string;
  needsManual?: boolean;
  address: {
    input: string;
    formatted: string;
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  measurement: {
    source: string;
    sourceDetail?: string;
    sqFt: number;
    squares: number;
    squaresRaw: number;
    pitchDegrees: number;
    pitchRise: string;
    pitchLabel: string;
    pitchMeasured: boolean;
  };
  pricing: {
    roofBeyond: {
      minPerSq: number;
      maxPerSq: number;
      low: number;
      high: number;
    };
  };
};

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function RoofEstimatorClient() {
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [addrErr, setAddrErr] = useState("");

  const [loading, setLoading] = useState(false);

  const [needsManual, setNeedsManual] = useState(false);
  const [manualSqFt, setManualSqFt] = useState("");
  const [manualStories, setManualStories] = useState("2");

  const [result, setResult] = useState<EstimateResult | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleAddressChange(val: string) {
    setAddress(val);
    setNeedsManual(false);
    setAddrErr("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length < 4) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/autocomplete?q=${encodeURIComponent(val.trim())}`);
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch {
        // Autocomplete is optional
      }
    }, 220);
  }

  function estimateAddress(addrText: string) {
    const clean = addrText.trim();
    if (clean.length < 6 || !/\d/.test(clean)) {
      setAddrErr("Please enter your full street address, city, and ZIP.");
      return;
    }
    setAddress(clean);
    setShowSuggestions(false);
    setNeedsManual(false);
    runEstimate(clean);
  }

  async function runEstimate(address: string, extra: Record<string, unknown> = {}) {
    setAddrErr("");
    setLoading(true);
    try {
      const estRes = await fetch(`${API_BASE}/api/estimate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, ...extra }),
      });
      const est: EstimateResult = await estRes.json();
      if (est.ok) {
        setResult(est);
        if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (est.needsManual) {
        setNeedsManual(true);
        setAddrErr(est.error || "");
      } else {
        setAddrErr(est.error || `Something went wrong. Please call ${brand.phoneDisplay}.`);
      }
    } catch {
      setAddrErr(`We could not reach the roof estimator right now. Please call ${brand.phoneDisplay} for an immediate quote.`);
    } finally {
      setLoading(false);
    }
  }

  function handleManualSubmit() {
    const sqft = Number(manualSqFt.replace(/\D/g, ""));
    if (!sqft || sqft < 400) {
      setAddrErr("Please enter your home's approximate square footage (for example, 2000).");
      return;
    }
    runEstimate(address, { manualHomeSqFt: sqft, manualStories });
  }

  const formattedResultAddress = result
    ? [
        result.address.street || result.address.input,
        [result.address.city, result.address.state].filter(Boolean).join(", ") +
          (result.address.zip ? " " + result.address.zip : ""),
      ]
        .filter(Boolean)
        .join(", ") + ", USA"
    : "";

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Ad-ready distraction-free header */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" aria-label={`${brand.dba} home`} className="shrink-0">
            <img
              src="/brand/rb-combined-logo-transparent-600.png"
              srcSet="/brand/rb-combined-logo-transparent-600.png 600w, /brand/rb-combined-logo-transparent-1200.png 1200w"
              alt={brand.dba}
              width={210}
              height={35}
              className="h-8 w-auto sm:h-9"
            />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-xs font-bold text-navy sm:inline-flex">
              <ShieldCheck aria-hidden="true" className="size-3.5 text-rust" />
              PA HIC #{brand.hic}
            </span>
            <a
              href={`tel:${brand.phoneTel}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-orange px-3.5 text-sm font-extrabold text-navy shadow-sm hover:bg-orange-dark sm:px-4"
            >
              <Phone aria-hidden="true" className="size-4" />
              <span>{brand.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        {!result && (
          <section>
            <div className="relative overflow-hidden rounded-2xl border border-line bg-navy shadow-card">
              <img
                src="/images/products/roofing-hero.webp"
                alt="Central Pennsylvania home with a new architectural shingle roof"
                className="h-44 w-full object-cover sm:h-56"
              />
              <span className="absolute left-3 top-3 rounded-full bg-navy/85 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                Central PA Homeowners
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-rust">
                Free Instant Roof Estimate
              </span>
              <GoogleRatingBadge />
            </div>

            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
              Get a Free, No-Obligation Online Roof Estimate{" "}
              <span className="text-rust">in Under 30 Seconds.</span>
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">
              Enter your address and our satellite roof lookup measures your roof, then shows your
              estimated price range for a new architectural shingle roof.
            </p>

            <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-lift sm:p-6">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span className="rounded-full bg-navy px-3 py-1 text-white">Step 1 of 2</span>
                <span className="rounded-full bg-paper px-3 py-1 text-navy">Satellite Lookup</span>
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-navy">Enter Your Property Address</h2>
              <p className="mt-1 text-sm text-muted">
                We&apos;ll locate your roof by satellite and calculate your price range.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (needsManual) handleManualSubmit();
                  else estimateAddress(address);
                }}
                noValidate
                className="mt-4 space-y-3"
              >
                <div className="relative">
                  <label htmlFor="estimator-address" className="sr-only">
                    Property address
                  </label>
                  <MapPin
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-rust"
                  />
                  <input
                    disabled={loading}
                    id="estimator-address"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Enter your address"
                    value={address}
                    onChange={(e) => handleAddressChange(e.target.value)}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    className="h-13 w-full rounded-lg border border-line bg-white pl-11 pr-4 text-base font-medium text-ink focus:border-navy focus:outline-none"
                  />
                  {!loading && !needsManual && showSuggestions && suggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-lift">
                      {suggestions.map((s) => (
                        <li key={s}>
                          <button
                            type="button"
                            onClick={() => estimateAddress(s)}
                            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-navy hover:bg-paper"
                          >
                            <MapPin aria-hidden="true" className="size-4 shrink-0 text-rust" />
                            <span>{s}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {addrErr && <p role="alert" className="text-sm font-semibold text-red-700">{addrErr}</p>}

                {needsManual && (
                  <div className="mt-5 rounded-xl border border-line bg-paper p-4">
                    <h2 className="text-base font-extrabold text-navy">
                      Enter your approximate home size
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      We couldn&apos;t measure this roof automatically — tell us roughly how big your home is.
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-bold text-navy">
                        Approx. home sq ft
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="2,000"
                          value={manualSqFt}
                          onChange={(e) => setManualSqFt(e.target.value)}
                          className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink"
                        />
                      </label>
                      <label className="block text-xs font-bold text-navy">
                        Stories
                        <select
                          value={manualStories}
                          onChange={(e) => setManualStories(e.target.value)}
                          className="mt-1 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink"
                        >
                          <option value="1">1 story</option>
                          <option value="1.5">1.5 stories</option>
                          <option value="2">2 stories</option>
                        </select>
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="mt-3 flex h-11 w-full items-center justify-center rounded-lg bg-navy px-5 text-sm font-extrabold text-white hover:bg-navy-deep"
                    >
                      {loading ? "Calculating…" : "Estimate My Roof →"}
                    </button>
                  </div>
                )}
                {!needsManual && (
                  <button
                    disabled={loading}
                    type="submit"
                    className="flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-orange px-6 text-base font-extrabold text-navy shadow-sm transition hover:bg-orange-dark"
                  >
                    {loading ? "Calculating…" : "Get My Instant Roof Price"}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </button>
                )}
                <p className="text-center text-xs text-muted">
                  Free · Takes 30 seconds · No obligation
                </p>
              </form>
            </div>

            <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-bold text-navy sm:text-sm">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="size-4 text-rust" />
                Satellite roof measurement
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="size-4 text-rust" />
                PA HIC #{brand.hic}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="size-4 text-rust" />
                Architectural shingle roofing
              </li>
            </ul>
          </section>
        )}

        {result && (
          <section className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rust">
              Step 2 of 2 · Your Estimate
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
              Your Roof Estimate Is Ready
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">
              Call or use the form below to request a free on-site inspection and a written quote.
            </p>

            <a
              href={`tel:${brand.phoneTel}`}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-orange px-6 text-lg font-extrabold text-navy shadow-sm hover:bg-orange-dark"
            >
              <Phone aria-hidden="true" className="size-5" />
              Call {brand.phoneDisplay} to Schedule
            </a>

            <div className="mt-6 rounded-2xl border border-line bg-white p-6 text-left shadow-lift sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rust">
                Your Estimated Roof Range
              </p>
              <p className="mt-2 text-lg font-extrabold text-navy">{formattedResultAddress}</p>
              <p className="mt-1 text-sm font-semibold text-muted">
                ~{result.measurement.squares} squares · {result.measurement.pitchLabel}
                {result.measurement.pitchMeasured ? "" : " (estimated)"}
              </p>

              <div className="mt-5 rounded-xl border border-line bg-paper p-5 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-navy">
                  Architectural Asphalt Shingles
                </p>
                <p className="mt-1 text-3xl font-black text-navy sm:text-4xl">
                  {money(result.pricing.roofBeyond.low)} – {money(result.pricing.roofBeyond.high)}
                </p>
                <p className="mt-2 text-xs font-semibold text-muted">
                  {result.measurement.sqFt.toLocaleString("en-US")} sq ft roof
                </p>
                <div className="mt-4 rounded-lg border-2 border-orange bg-sand px-4 py-3">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-rust">
                    Current offer
                  </p>
                  <p className="mt-1 text-2xl font-black leading-tight text-navy sm:text-3xl">
                    50% off installation
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    Ask about this offer when you schedule your free on-site inspection.
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-muted">
                Planning estimate only — not a binding offer or contract. Final pricing is subject
                to an on-site inspection and your written quote from {brand.dba}.
              </p>
            </div>

            <div className="mt-5 rounded-xl border-2 border-orange bg-sand p-4 text-sm text-navy">
              <p className="text-lg font-black text-navy">50% off installation</p>
              <p className="mt-1">
                Mention this offer when you call to schedule your free on-site inspection and
                written quote.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-left shadow-lift">
              <h2 className="mb-4 text-xl font-extrabold text-navy">Request a Free Roof Inspection</h2>
              <LeapForm />
            </div>

            <div className="mt-8">
              <GoogleReviewCard />
            </div>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                setNeedsManual(false);
                setManualSqFt("");
                setManualStories("2");
                if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:text-rust"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Estimate another property
            </button>
          </section>
        )}
      </main>

      <footer className="mt-12 border-t border-line bg-navy-deep py-8 text-center text-xs text-white/75">
        <div className="mx-auto max-w-4xl space-y-1.5 px-4">
          <p className="font-bold text-white">
            {brand.dba} · {brand.locality} ·{" "}
            <a href={`tel:${brand.phoneTel}`} className="text-orange hover:underline">
              {brand.phoneDisplay}
            </a>
          </p>
          <p>
            {brand.dba} is a DBA of {brand.legalName}. PA HIC #{brand.hic}.
          </p>
        </div>
      </footer>
    </div>
  );
}
