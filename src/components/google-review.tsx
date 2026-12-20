import { Star } from "lucide-react";
import { googleReview } from "@/content/reviews";

function Stars({ className = "size-4" }: { className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} aria-hidden="true" className={`${className} fill-[#fbbc04] text-[#fbbc04]`} />
      ))}
    </span>
  );
}

/** Crisp "5.0 ★ Rated on Google" trust pill. Works on light or dark backgrounds. */
export function GoogleRatingBadge({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold shadow-sm sm:text-[13px] ${
        dark ? "border-white/25 bg-white/10 text-white" : "border-line bg-white text-navy"
      } ${className}`}
    >
      <span className="font-black tracking-tight">
        <span className="text-[#4285F4]">G</span>
        <span className="text-[#EA4335]">o</span>
        <span className="text-[#FBBC05]">o</span>
        <span className="text-[#4285F4]">g</span>
        <span className="text-[#34A853]">l</span>
        <span className="text-[#EA4335]">e</span>
      </span>
      <span>5.0</span>
      <Stars className="size-3.5" />
      <span className={dark ? "text-white/90" : "text-navy"}>Rated 5 Stars on Google</span>
    </span>
  );
}

/** Tom Higgins's exact 5-star Google review card. */
export function GoogleReviewCard({ className = "" }: { className?: string }) {
  return (
    <figure className={`mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 text-left shadow-card sm:p-8 ${className}`}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-lg font-extrabold text-white"
        >
          {googleReview.reviewer.charAt(0)}
        </span>
        <div>
          <figcaption className="text-base font-extrabold text-navy">{googleReview.reviewer}</figcaption>
          <p className="text-xs font-semibold text-muted">Google Review · {googleReview.business}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Stars className="size-5" />
        <span className="text-sm font-extrabold text-navy">5.0</span>
      </div>
      <blockquote className="mt-3 text-[16px] leading-7 text-ink sm:text-[17px]">
        <p>“{googleReview.quote}”</p>
      </blockquote>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.14em] text-muted">Posted on Google</p>
    </figure>
  );
}

/** Social-proof section: heading + rating badge + the review card. */
export function GoogleReviewSection({ tone = "sand" }: { tone?: "sand" | "white" }) {
  return (
    <section aria-labelledby="google-review-heading" className={tone === "sand" ? "bg-sand" : "bg-white"}>
      <div className="mx-auto max-w-7xl px-4 py-14 text-center lg:py-18">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-rust">5-Star Google Review</p>
        <h2 id="google-review-heading" className="mt-2 text-3xl font-extrabold text-navy">
          What our customers say on Google
        </h2>
        <div className="mt-5 flex justify-center">
          <GoogleRatingBadge />
        </div>
        <div className="mt-8">
          <GoogleReviewCard />
        </div>
      </div>
    </section>
  );
}
