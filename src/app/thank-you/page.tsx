import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, FileText, Phone, ShieldCheck } from "lucide-react";
import { brand } from "@/content/brand";

export const metadata: Metadata = {
  title: "Estimate Request Received",
  description:
    "Thank you for requesting a free written exterior estimate from Roof & Beyond Home Solutions in Central PA.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you/" },
};

export default function ThankYouPage() {
  return (
    <main className="bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-4">
        <div className="rounded-3xl border border-line bg-white p-8 shadow-lift sm:p-12">
          <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 aria-hidden="true" className="size-8" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-rust">
            Request Received
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
            We got your estimate request!
          </h1>
          <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
            Thank you for reaching out to <strong className="text-navy">{brand.dba}</strong>. Our
            Central PA team will reach out during business hours ({brand.hours}) to confirm a
            convenient time for your free on-site inspection.
          </p>

          <div className="mt-8 rounded-2xl border border-navy/15 bg-navy p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-orange">
              Want to pick your inspection slot right now?
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-white/90">
                Call our Central PA line directly — answered 7 days a week, 9 AM to 8 PM.
              </p>
              <a
                href={`tel:${brand.phoneTel}`}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-orange px-5 font-extrabold text-navy hover:bg-orange-dark"
              >
                <Phone aria-hidden="true" className="size-4" />
                {brand.phoneDisplay}
              </a>
            </div>
          </div>

          <h2 className="mt-10 text-xl font-extrabold text-navy">What happens next</h2>
          <ol className="mt-4 space-y-4">
            {[
              {
                icon: Clock,
                title: "1. Quick confirmation call or text",
                body: "We confirm your address, which exterior areas you want checked, and pick a time that works for you.",
              },
              {
                icon: ShieldCheck,
                title: "2. Thorough in-person inspection",
                body: "We take exact measurements and photos so you see the true condition of your roof, gutters, windows, or siding.",
              },
              {
                icon: FileText,
                title: "3. Clear line-by-line written quote",
                body: "You receive a straight written scope and price with zero pressure — nothing is scheduled until you approve.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-3.5 rounded-xl border border-line bg-paper p-4">
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-rust" />
                <div>
                  <p className="font-bold text-navy">{title}</p>
                  <p className="mt-0.5 text-sm text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
            <Link
              href="/exterior/"
              className="inline-flex h-11 items-center rounded-lg border-2 border-navy px-5 text-sm font-bold text-navy hover:bg-navy hover:text-white"
            >
              Browse Exterior Services
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-lg px-4 text-sm font-semibold text-muted hover:text-navy"
            >
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
