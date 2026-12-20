import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { SiteChrome } from "@/components/site-chrome";
import { brand, socialImage } from "@/content/brand";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.dba} | Roofing, Gutter Protection, ProVia Windows & Siding in Central PA`,
    template: `%s | ${brand.dba}`,
  },
  description: brand.description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/brand/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/rb-square-logo-1024.png", sizes: "1024x1024", type: "image/png" },
    ],
    apple: [
      { url: "/brand/icon-180.png", sizes: "180x180", type: "image/png" },
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  applicationName: brand.dba,
  openGraph: {
    type: "website",
    siteName: brand.dba,
    locale: "en_US",
    title: {
      default: `${brand.dba} | Roofing, Gutter Protection, ProVia Windows & Siding in Central PA`,
      template: `%s | ${brand.dba}`,
    },
    description: brand.description,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    images: [socialImage.url],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
