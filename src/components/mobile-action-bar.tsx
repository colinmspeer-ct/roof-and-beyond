"use client";

import { FileText, Phone } from "lucide-react";
import { brand } from "@/content/brand";

export function MobileActionBar() {
  function handleQuoteClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById("estimate") || document.getElementById("hero-quote") || document.getElementById("quote-form");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 py-2.5 shadow-lift backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5">
        <a
          href={`tel:${brand.phoneTel}`}
          className="flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-navy text-[15px] font-bold text-navy"
        >
          <Phone aria-hidden="true" className="size-4" />
          Call Now
        </a>
        <a
          href="/contact/#estimate"
          onClick={handleQuoteClick}
          className="flex h-12 items-center justify-center gap-2 rounded-lg bg-orange text-[15px] font-extrabold text-navy shadow-sm"
        >
          <FileText aria-hidden="true" className="size-4" />
          Free Quote
        </a>
      </div>
    </div>
  );
}
