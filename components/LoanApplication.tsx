"use client";

import { useState } from "react";

export default function LoanApplication({
  vehicleName,
  vehiclePrice,
}: {
  vehicleName: string;
  vehiclePrice: string;
}) {
  const [name,setName] = useState("");
  const [phone,setPhone] = useState("");
  const [income,setIncome] = useState("");
  const [employer,setEmployer] = useState("");

  const [financeType,setFinanceType] =
    useState("BANK_HP");

  const [bank,setBank] =
    useState("Maybank");

  const [loading,setLoading] =
    useState(false);

  const [success,setSuccess] =
    useState(false);

  const canSubmit =
    name &&
    phone &&
    income &&
    employer;

  async function submitApplication() {
    try {
      setLoading(true);

      const response = await fetch(
        "/api/loan-applications",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            vehicle: vehicleName,
            financeType,
            customerName: name,
            phone,
            monthlyIncome: income,
            employer,
            preferredBank: bank,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed");
      }

      setSuccess(true);

      window.open(
        "https://wa.me/60197585987?text=" +
        encodeURIComponent(
`Loan Application

Vehicle:
${vehicleName}

Vehicle Price:
${vehiclePrice}

Finance Type:
${financeType}

Name:
${name}

Mobile:
${phone}

Monthly Income:
${income}

Employer:
${employer}

Preferred Bank:
${bank}`
        ),
        "_blank"
      );
    } catch (error) {
      console.error(error);
      alert(
        "Unable to submit application."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10 rounded-2xl bg-zinc-900 p-6">
      <h2 className="mb-6 text-2xl font-bold">
        Loan Application
      </h2>

      <div className="grid gap-4">

        <select
          value={financeType}
          onChange={(e)=>
            setFinanceType(
              e.target.value
            )
          }
          className="rounded-lg bg-zinc-800 p-3"
        >
          <option value="BANK_HP">
            Bank Hire Purchase
          </option>

          <option value="PERSONAL_LOAN">
            Personal Loan
          </option>

          <option value="CASH">
            Cash Purchase
          </option>

          <option value="CONTACT">
            Contact Me
          </option>
        </select>

        <input
          value={name}
          onChange={(e)=>
            setName(e.target.value)
          }
          placeholder="Full Name"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={phone}
          onChange={(e)=>
            setPhone(e.target.value)
          }
          placeholder="Mobile Number"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={income}
          onChange={(e)=>
            setIncome(e.target.value)
          }
          placeholder="Monthly Income (RM)"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <input
          value={employer}
          onChange={(e)=>
            setEmployer(e.target.value)
          }
          placeholder="Employer"
          className="rounded-lg bg-zinc-800 p-3"
        />

        <select
          value={bank}
          onChange={(e)=>
            setBank(e.target.value)
          }
          className="rounded-lg bg-zinc-800 p-3"
        >
          <option>Maybank</option>
          <option>CIMB</option>
          <option>Public Bank</option>
          <option>RHB</option>
          <option>Hong Leong</option>
          <option>AmBank</option>
          <option>Bank Islam</option>
        </select>

        {success && (
          <div className="rounded-lg bg-green-700 p-3">
            Loan application submitted successfully.
          </div>
        )}

        <button
          disabled={
            !canSubmit || loading
          }
          onClick={submitApplication}
          className="rounded-lg bg-white px-5 py-3 font-bold text-black disabled:bg-zinc-700 disabled:text-white"
        >
          {loading
            ? "Submitting..."
            : "Submit Loan Application"}
        </button>

      </div>
    </div>
  );
}
