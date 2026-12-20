"use client";

import { usePathname } from "next/navigation";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, TopBar } from "@/components/site-header";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandalone = pathname?.startsWith("/lp") || pathname?.startsWith("/roof-estimator");

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-orange focus:px-3 focus:py-2 focus:font-bold focus:text-navy"
      >
        Skip to content
      </a>
      <TopBar />
      <SiteHeader />
      <div id="content" className="flex-1 pb-24 md:pb-0">
        {children}
      </div>
      <SiteFooter />
      <MobileActionBar />
    </>
  );
}
