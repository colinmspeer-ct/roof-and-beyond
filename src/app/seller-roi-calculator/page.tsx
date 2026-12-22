import type { Metadata } from "next";
import Link from "next/link";
import { SellerRoiCalculatorClient } from "@/components/seller-roi-calculator-client";

export const metadata: Metadata = {
  title: "Home Seller Exterior ROI Calculator",
  description: "Estimate how much roof, siding, window and gutter upgrades could add to your home’s resale value using your quotes and Middle Atlantic data.",
  alternates: { canonical: "/seller-roi-calculator/" },
};

export default function SellerRoiCalculatorPage() {
  return (
    <main className="bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <h1 className="text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
          Home Seller Exterior ROI Calculator
        </h1>
        <p className="mt-3 text-muted">
          Enter your quotes to see how much each project could add to your sale price. Leave unused projects blank.
        </p>
        <SellerRoiCalculatorClient />
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <Link href="/contact/#estimate" className="rounded-lg bg-orange px-5 py-3 text-sm font-bold text-navy hover:bg-orange-dark">
            Want an exact quote for your home?
          </Link>
          <Link href="/roof-estimator/" className="text-sm font-bold text-rust hover:underline">
            Need your roof size first? Try our Satellite Roof Estimator
          </Link>
        </div>
        <section className="rounded-xl border border-line bg-sand p-5 text-sm leading-6 text-muted">
          <h2 className="mb-1 text-base text-navy">How we estimate resale value</h2>
          We multiply each cost by the share typically recouped at resale. The{" "}
          <a className="font-semibold text-rust underline" href="https://www.jlconline.com/cost-vs-value/2025/middle-atlantic/">
            2025 Cost vs. Value Report
          </a>{" "}
          lists Middle Atlantic rates of 96.3% for vinyl siding, 99.3% for fiber-cement siding,
          64.1% for vinyl windows and 58.3% for asphalt shingle roofs.
          The report has no standalone gutter line item, so we use a 75% industry estimate for gutters and guards.
          Local comparable sales, interior condition and your neighborhood’s price ceiling affect the actual sale price.
        </section>
      </div>
    </main>
  );
}
