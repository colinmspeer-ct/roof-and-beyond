import Link from "next/link";

export function ToolLinks({ className }: { className: string }) {
  return (
    <>
      <li><Link className={className} href="/roof-estimator/">Satellite Roof Estimator</Link></li>
      <li><Link className={className} href="/seller-roi-calculator/">Home Seller ROI Calculator</Link></li>
    </>
  );
}
