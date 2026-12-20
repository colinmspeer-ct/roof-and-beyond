import { Award, Clock, FileText, ShieldCheck } from "lucide-react";
import { brand } from "@/content/brand";
import { GoogleRatingBadge } from "@/components/google-review";

const signals = [
  { icon: ShieldCheck, title: `PA HIC #${brand.hic}`, body: "Registered PA home improvement contractor" },
  { icon: Award, title: "Authorized ProVia Distributor", body: "ProVia replacement windows & siding" },
  { icon: FileText, title: "Written line-by-line quote", body: "Clear scope & price before work begins" },
  { icon: Clock, title: "9 AM–8 PM, 7 days", body: "Central PA service from Mechanicsburg, PA" },
];

export function TrustSignals() {
  return (
    <section aria-label="Business credentials" className="border-b border-line bg-paper">
      <div className="mx-auto flex max-w-7xl justify-center px-4 pt-5">
        <GoogleRatingBadge />
      </div>
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 lg:grid-cols-4">
        {signals.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-center gap-3 sm:items-start">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-rust shadow-card sm:size-11">
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-[14px] font-extrabold leading-tight text-navy sm:text-[15px]">{title}</span>
              <span className="mt-0.5 hidden text-[13px] leading-snug text-muted sm:block">{body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
