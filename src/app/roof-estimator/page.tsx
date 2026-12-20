import type { Metadata } from "next";
import { RoofEstimatorClient } from "@/components/roof-estimator-client";
import { brand } from "@/content/brand";

export const metadata: Metadata = {
  title: `Instant Satellite Roof Estimator | ${brand.dba}`,
  description:
    "Measure your Central Pennsylvania roof by satellite in 30 seconds and get an instant architectural shingle price range from Roof & Beyond.",
  alternates: { canonical: "/roof-estimator/" },
};

export default function RoofEstimatorPage() {
  return <RoofEstimatorClient />;
}
