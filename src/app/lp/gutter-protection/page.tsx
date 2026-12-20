import type { Metadata } from "next";
import { LpTemplate } from "@/components/lp-template";
import { productPhotos } from "@/content/media";

export const metadata: Metadata = {
  title: "Free Central PA Gutter Protection Quote",
  description:
    "Never clean gutters again. Stainless micro-mesh gutter protection & seamless aluminum gutters installed across Central PA. Free inspection.",
  robots: { index: false, follow: false },
};

export default function LpGutterProtectionPage() {
  return (
    <LpTemplate
      config={{
        service: "gutter-protection",
        eyebrow: "Central PA Seamless Gutters & Gutter Protection",
        headline: "Never Clean Your Gutters Again —",
        headlineAccent: "Permanent Gutter Protection.",
        subheadline:
          "Stainless micro-mesh gutter protection engineered to block maple leaves, pine needles, oak tassels, and shingle grit while draining heavy Pennsylvania storms cleanly.",
        checks: [
          "Surgical-grade stainless micro-mesh blocks fine debris & pine needles",
          "Installs on sound existing gutters or pairs with new seamless gutters",
          "Free on-site pitch, fascia & downspout inspection + written quote",
        ],
        formTitle: "Get Your Free Gutter Protection Quote",
        formCta: "Get My Gutter Protection Quote",
        heroPhoto: productPhotos.gutterProtectionHero,
        showWithVsWithout: true,
        highlightsEyebrow: "Why Homeowners Upgrade",
        highlightsTitle: "Engineered for Pennsylvania trees & heavy downpours",
        highlights: [
          {
            title: "Stops Leaves & Pine Needles",
            body: "Fine stainless micro-mesh keeps out maple helicopters, oak tassels, pine needles, and roof grit.",
          },
          {
            title: "High-Flow Storm Performance",
            body: "Rainwater pulls smoothly through the mesh into your gutter trough instead of cascading over the front edge.",
          },
          {
            title: "Low-Profile Curb Appeal",
            body: "Sits cleanly along your roofline so it stays virtually invisible from the street.",
          },
          {
            title: "Seamless Gutters Available Too",
            body: "Need new gutters? We custom-fit continuous seamless aluminum gutters with hidden hangers in the same visit.",
          },
        ],
        galleryTitle: "Micro-Mesh Engineering & Real Home Protection",
        gallery: [
          productPhotos.gutterProtectionCloseup,
          productPhotos.gutterProtectionRainFlow,
          productPhotos.gutterProtectionWithReal,
        ],
        faqs: [
          {
            q: "Does micro-mesh gutter protection handle pine needles and maple seeds?",
            a: "Yes. Unlike wide plastic screens, fine stainless micro-mesh blocks small debris like pine needles, maple helicopters, and shingle grit while allowing rainwater to drain freely.",
          },
          {
            q: "Can you install gutter protection on my existing gutters?",
            a: "Yes, provided your existing gutters and fascia are structurally sound. We check pitch, hangers, seams, and downspouts during your free inspection.",
          },
          {
            q: "Can I replace old leaking gutters at the same time?",
            a: "Yes. We install custom seamless aluminum gutters paired with stainless micro-mesh gutter protection in one clean project.",
          },
          {
            q: "How is gutter protection priced?",
            a: "We measure your exact linear footage, corners, and roofline height in person and give you a straight written quote with zero gimmicks.",
          },
        ],
        finalCtaHeading: "Stay off the ladder for good.",
        finalCtaBody:
          "Schedule your free Central PA gutter & gutter protection inspection in 30 seconds or call (717) 804-0990.",
      }}
    />
  );
}
