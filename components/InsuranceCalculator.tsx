"use client";

import { useMemo, useState } from "react";

export default function InsuranceCalculator({
  vehiclePrice,
  engineCapacity,
}: {
  vehiclePrice: string;
  engineCapacity: string;
}) {
  const [ncd, setNcd] = useState(55);
  const [windscreen, setWindscreen] = useState(true);

  const result = useMemo(() => {
    const price = Number(
      vehiclePrice.replace("RM", "").replace(/,/g, "")
    );

    const cc = Number(
      engineCapacity.replace("cc", "")
    );

    const basicPremium =
      price * 0.03;

    const ncdDiscount =
      basicPremium * (ncd / 100);

    const windscreenCost =
      windscreen ? 300 : 0;

    const insurance =
      basicPremium -
      ncdDiscount +
      windscreenCost;

    let roadTax = 90;

    if (cc > 1600) roadTax = 380;
    if (cc > 2000) roadTax = 750;
    if (cc > 2500) roadTax = 1200;

    return {
      insurance,
      roadTax,
    };
  }, [
    vehiclePrice,
    engineCapacity,
    ncd,
    windscreen,
  ]);

  return (
    <div className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-6 text-2xl font-bold">
        Insurance & Road Tax Estimate
      </h2>

      <div className="grid gap-4 md:grid-cols-2">

        <div>
          <label className="mb-2 block">
            NCD %
          </label>

          <select
            value={ncd}
            onChange={(e) =>
              setNcd(Number(e.target.value))
            }
            className="w-full rounded-lg bg-zinc-800 p-3"
          >
            <option value={0}>0%</option>
            <option value={25}>25%</option>
            <option value={30}>30%</option>
            <option value={38.33}>38.33%</option>
            <option value={45}>45%</option>
            <option value={55}>55%</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={windscreen}
            onChange={(e) =>
              setWindscreen(e.target.checked)
            }
          />

          <span>Include Windscreen Cover</span>
        </div>

      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">

        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="text-zinc-400">
            Estimated Insurance
          </div>

          <div className="text-xl font-bold">
            RM {result.insurance.toFixed(0)}
          </div>
        </div>

        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="text-zinc-400">
            Estimated Road Tax
          </div>

          <div className="text-xl font-bold">
            RM {result.roadTax.toFixed(0)}
          </div>
        </div>

      </div>

      <p className="mt-4 text-sm text-zinc-500">
        Indicative estimate only. Actual insurer and JPJ rates may vary.
      </p>
    </div>
  );
}
