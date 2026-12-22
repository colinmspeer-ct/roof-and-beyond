"use client";

import { useState } from "react";

const empty = { roof: "", siding: "", windows: "", gutters: "", home: "" };
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function SellerRoiCalculatorClient() {
  const [values, setValues] = useState(empty);
  const [fiber, setFiber] = useState(false);
  const projects = [
    { id: "roof", label: "Roof Replacement (Asphalt Shingles)", rate: 58.3, example: "20,000" },
    { id: "siding", label: "Siding Replacement", rate: fiber ? 99.3 : 96.3, example: "30,000" },
    { id: "windows", label: "Window Replacement (Vinyl Windows)", rate: 64.1, example: "4,000" },
    { id: "gutters", label: "Gutters & Guards", rate: 75, example: "3,500" },
  ] as const;
  const rows = projects.map((project) => {
    const cost = Number(values[project.id]);
    const added = Math.round(cost * project.rate) / 100;
    return { ...project, cost, added };
  });
  const investment = rows.reduce((sum, row) => sum + row.cost, 0);
  const resale = rows.reduce((sum, row) => sum + row.added, 0);

  function amountInput(id: keyof typeof empty, placeholder: string) {
    return (
      <div className="relative">
        <span aria-hidden="true" className="absolute left-3 top-3 text-muted">$</span>
        <input
          id={id}
          inputMode="decimal"
          className="h-12 w-full rounded-lg border border-line bg-paper pl-7 pr-2 font-semibold text-navy placeholder:font-normal placeholder:text-muted focus:ring-2 focus:ring-orange"
          placeholder={placeholder}
          value={values[id]}
          onChange={(event) => {
            const value = event.target.value.replace(/[$,\s]/g, "");
            if (/^\d{0,10}(\.\d{0,2})?$/.test(value)) {
              setValues({ ...values, [id]: value === "." ? "0." : value });
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
      <section className="divide-y divide-line rounded-2xl border border-line bg-white px-4 shadow-card sm:px-6">
        <h2 className="py-4 text-xl text-navy">Project costs</h2>
        {rows.map(({ id, label, rate, example, added }) => (
          <div key={id} className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label htmlFor={id} className="font-bold text-navy">{label}</label>
              <span className="text-xs font-semibold text-rust">
                {rate}% recouped{id === "gutters" && " (industry estimate)"}
              </span>
            </div>
            {id === "siding" && (
              <div role="group" aria-label="Siding material" className="mt-2 inline-flex rounded-lg bg-paper p-1">
                {["Vinyl Siding", "Fiber-Cement Siding"].map((name, index) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={fiber === (index === 1)}
                    onClick={() => setFiber(index === 1)}
                    className="rounded-md px-3 py-2 text-xs font-bold text-navy aria-pressed:bg-navy aria-pressed:text-white"
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-2 grid grid-cols-2 items-center gap-4">
              {amountInput(id, example)}
              <output htmlFor={id} className="text-xs text-muted">
                <strong className="block text-lg text-navy">+{currency.format(added)}</strong>{" "}
                estimated resale value
              </output>
            </div>
          </div>
        ))}
      </section>
      <section className="rounded-2xl bg-navy p-5 text-white shadow-card sm:p-7">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Your estimate</h2>
          <button type="button" className="py-2 text-sm font-bold text-orange hover:underline"
            onClick={() => { setValues(empty); setFiber(false); }}>
            Clear
          </button>
        </div>
        <dl aria-live="polite" className="my-5 border-y border-white/20 py-5 text-sm">
          <dt>Total Project Investment</dt>
          <dd className="mt-1 text-2xl font-bold">{currency.format(investment)}</dd>
          <dt className="mt-5">Total Estimated Resale Value Added</dt>
          <dd className="mt-1 text-3xl font-extrabold text-orange">+{currency.format(resale)}</dd>
        </dl>
        <label htmlFor="home" className="mb-2 block text-sm font-semibold">
          Current As-Is Home Value ($) <span className="font-normal">(optional)</span>
        </label>
        {amountInput("home", "250,000")}
        {values.home && (
          <div aria-live="polite" className="mt-5 text-sm">
            Estimated As-Is Value
            <strong className="block text-xl">{currency.format(Number(values.home))}</strong>
            <p className="mt-3">→ Estimated Post-Upgrade Resale Value</p>
            <strong className="block text-2xl text-orange">{currency.format(Number(values.home) + resale)}</strong>
          </div>
        )}
      </section>
    </div>
  );
}
