import type { Metadata } from "next";
import { PlainHero } from "@/components/plain-hero";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { brand } from "@/content/brand";
import { breadcrumbNode } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Privacy",
  description: `Privacy notes for ${brand.dba}, including the estimate form and optional text messages.`,
  alternates: { canonical: "/privacy/" },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Privacy", path: "/privacy/" },
];

export default function PrivacyPage() {
  return (
    <>
    <PlainHero crumbs={crumbs} eyebrow="Legal" />
    <main className="mx-auto max-w-3xl px-4 py-12 lg:py-16">
      <JsonLd data={breadcrumbNode(crumbs)} />
      <p className="text-sm leading-6 text-muted">{brand.dbaLine}</p>
      <article data-unique="true" className="prose-rb mt-6 space-y-4 [&_a]:font-semibold [&_a]:text-navy [&_a]:underline">
        <h1 className="!mt-0 text-4xl text-navy sm:text-5xl">Privacy</h1>
        <p>
          This page describes how {brand.dba} handles the details you send
          from {brand.domain}.
        </p>
        <p>
          The estimate form is the embedded Roofing Services Registration form.
          It collects the contact and property details printed on that form.
          {brand.dba} uses the submission to answer the inquiry. A text-message
          choice, if the form shows one, is optional.
        </p>
        <p>
          The company does not sell personal information. It uses estimate
          details to look at a house and reply. Access is limited to people
          who schedule or perform that work.
        </p>
        <h2 className="pt-4">Mobile information</h2>
        <p>
          If you give a mobile number or agree to texts, that number and that
          yes stay with this company. We will not hand them to another firm,
          or to a related business, so those businesses can advertise their
          own work. A yes to texts is used only to send the messages you
          asked for and to run the estimate desk.
        </p>
        <h2 className="pt-4">Text messages</h2>
        <p>
          The optional checkbox says: By checking this box, you agree to receive
          text messages from Roof & Beyond Home Solutions about your inquiry.
          Message and data rates may apply. Message frequency varies. Reply STOP
          to opt out, HELP for help. Consent is not a condition of purchase.
          Leaving the box unchecked does not block an estimate.
        </p>
        <p>
          For a privacy question, email {brand.email} or call {brand.phoneDisplay}.
          Mechanicsburg, PA is the published city. No street address is listed.
        </p>
      </article>
    </main>
    <PageCta />
    </>
  );
}
