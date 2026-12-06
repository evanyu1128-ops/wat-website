"use client";

import { useMemo, useState } from "react";

export default function LoanCalculator({
  vehiclePrice,
}: {
  vehiclePrice: string;
}) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(10);
  const [interestRate, setInterestRate] = useState(3.5);
  const [tenure, setTenure] = useState(9);

  const result = useMemo(() => {
    const price = Number(
      vehiclePrice.replace("RM", "").replace(/,/g, "")
    );

    const downPayment =
      price * (downPaymentPercent / 100);

    const loanAmount =
      price - downPayment;

    const totalInterest =
      loanAmount *
      (interestRate / 100) *
      tenure;

    const totalRepayment =
      loanAmount + totalInterest;

    const monthly =
      totalRepayment / (tenure * 12);

    return {
      downPayment,
      loanAmount,
      totalInterest,
      monthly,
    };
  }, [
    vehiclePrice,
    downPaymentPercent,
    interestRate,
    tenure,
  ]);

  return (
    <div className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-6 text-2xl font-bold">
        Estimated Loan Calculator
      </h2>

      <div className="grid gap-4 md:grid-cols-3">

        <div>
          <label className="mb-2 block">
            Down Payment %
          </label>

          <select
            value={downPaymentPercent}
            onChange={(e) =>
              setDownPaymentPercent(Number(e.target.value))
            }
            className="w-full rounded-lg bg-zinc-800 p-3"
          >
            <option value={5}>5%</option>
            <option value={10}>10%</option>
            <option value={20}>20%</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block">
            Interest Rate %
          </label>

          <select
            value={interestRate}
            onChange={(e) =>
              setInterestRate(Number(e.target.value))
            }
            className="w-full rounded-lg bg-zinc-800 p-3"
          >
            <option value={2.5}>2.5%</option>
            <option value={3}>3.0%</option>
            <option value={3.5}>3.5%</option>
            <option value={4}>4.0%</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block">
            Loan Tenure
          </label>

          <select
            value={tenure}
            onChange={(e) =>
              setTenure(Number(e.target.value))
            }
            className="w-full rounded-lg bg-zinc-800 p-3"
          >
            <option value={5}>5 Years</option>
            <option value={7}>7 Years</option>
            <option value={9}>9 Years</option>
          </select>
        </div>

      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">

        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="text-zinc-400">
            Down Payment
          </div>

          <div className="text-xl font-bold">
            RM {result.downPayment.toFixed(0)}
          </div>
        </div>

        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="text-zinc-400">
            Loan Amount
          </div>

          <div className="text-xl font-bold">
            RM {result.loanAmount.toFixed(0)}
          </div>
        </div>

        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="text-zinc-400">
            Estimated Interest
          </div>

          <div className="text-xl font-bold">
            RM {result.totalInterest.toFixed(0)}
          </div>
        </div>

        <div className="rounded-lg bg-zinc-800 p-4">
          <div className="text-zinc-400">
            Estimated Monthly
          </div>

          <div className="text-2xl font-bold text-green-400">
            RM {result.monthly.toFixed(0)}
          </div>
        </div>

      </div>

      <p className="mt-4 text-sm text-zinc-500">
        Indicative estimate only. Subject to bank approval.
      </p>
    </div>
  );
}
