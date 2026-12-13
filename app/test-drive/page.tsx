"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type PublicVehicle = {
  stock_no: string;
  make: string;
  model: string;
};

// WAT_PUBLIC_VEHICLE_SELECTOR_V1

type FormData = {
  customerName: string;
  phone: string;
  vehicle: string;
  preferredDate: string;
  identity_type: "MYKAD" | "PASSPORT";
  identity_number: string;
  licence_number: string;
  licence_class: string;
  licence_expiry: string;
  consent: boolean;
};

const INITIAL: FormData = {
  customerName: "",
  phone: "",
  vehicle: "",
  preferredDate: "",
  identity_type: "MYKAD",
  identity_number: "",
  licence_number: "",
  licence_class: "D",
  licence_expiry: "",
  consent: false
};

function TestDriveApplicationContent() {
  const searchParams = useSearchParams();

  const [form, setForm] = useState<FormData>(INITIAL);

  const [vehicles, setVehicles] = useState<PublicVehicle[]>([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [vehiclesError, setVehiclesError] = useState("");


  useEffect(() => {
    const selectedVehicle =
      searchParams.get("vehicle")?.trim() ?? "";

    if (selectedVehicle && selectedVehicle.length <= 150) {
      setForm(current => ({
        ...current,
        vehicle: selectedVehicle
      }));
    }
  }, [searchParams]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");


  useEffect(() => {
    let cancelled = false;

    async function loadPublicVehicles() {
      setVehiclesLoading(true);
      setVehiclesError("");

      try {
        const response = await fetch("/api/public-vehicles", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Unable to load available vehicles.");
        }

        const result: unknown = await response.json();

        const records: unknown[] = Array.isArray(result)
          ? result
          : result &&
            typeof result === "object" &&
            "vehicles" in result &&
            Array.isArray(result.vehicles)
          ? result.vehicles
          : [];

        const approved: PublicVehicle[] = [];

        for (const item of records) {
          if (!item || typeof item !== "object") continue;

          const row = item as Record<string, unknown>;

          if (
            typeof row.stock_no !== "string" ||
            typeof row.make !== "string" ||
            typeof row.model !== "string" ||
            row.show_vehicle === false ||
            row.public_status === "HIDDEN"
          ) {
            continue;
          }

          approved.push({
            stock_no: row.stock_no,
            make: row.make,
            model: row.model
          });
        }

        if (!cancelled) {
          setVehicles(approved);

          if (approved.length === 0) {
            setVehiclesError(
              "No vehicles currently available for online booking."
            );
          }
        }

      } catch (error) {
        if (!cancelled) {
          setVehiclesError(
            error instanceof Error
              ? error.message
              : "Unable to load vehicles."
          );
        }
      } finally {
        if (!cancelled) setVehiclesLoading(false);
      }
    }

    void loadPublicVehicles();

    return () => {
      cancelled = true;
    };
  }, []);

  function update(
    field: keyof FormData,
    value: string | boolean
  ) {
    setForm(current => ({
      ...current,
      [field]: value
    }));
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    if (!vehicles.some(vehicle => vehicle.stock_no === form.vehicle)) {
      setMessage("Select an available public vehicle.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/test-drive-application",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...form,
            website: (
              document.getElementById("wat-website-field") as HTMLInputElement | null
            )?.value ?? ""
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Submission failed."
        );
      }

      setForm(INITIAL);

      setMessage(
        `Application submitted successfully. Reference: ${result.application_id}`
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-4 text-4xl font-bold">
          Book a Test Drive
        </h1>

        <p className="mb-8 text-zinc-400">
          Malaysian identity and driving licence details
          are validated before submission.
          Only the final four characters of each identification
          number are retained.
        </p>

        <form onSubmit={submit} className="space-y-5">

          <div
            aria-hidden="true"
            className="absolute -left-[9999px]"
          >
            <label htmlFor="wat-website-field">
              Website
            </label>

            <input
              id="wat-website-field"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>


          {([
            ["customerName", "Full Name", "text"],
            ["phone", "Phone Number", "tel"],
            ["preferredDate", "Preferred Date", "date"]
          ] as const).map(([field, label, type]) => (
            <label key={field} className="block">
              {label}

              <input
                required
                type={type}
                value={form[field]}
                onChange={e => update(field, e.target.value)}
                className="mt-2 w-full rounded bg-zinc-800 p-3"
              />
            </label>
          ))}


          <label className="block">
            Vehicle

            <select
              required
              value={form.vehicle}
              disabled={vehiclesLoading || vehicles.length === 0}
              onChange={e => update("vehicle", e.target.value)}
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            >
              <option value="">
                {vehiclesLoading
                  ? "Loading vehicles..."
                  : "Select Vehicle"}
              </option>

              {vehicles.map(vehicle => (
                <option
                  key={vehicle.stock_no}
                  value={vehicle.stock_no}
                >
                  {vehicle.stock_no} - {vehicle.make} {vehicle.model}
                </option>
              ))}
            </select>

            {vehiclesError && (
              <span role="alert" className="mt-2 block text-sm text-red-400">
                {vehiclesError}
              </span>
            )}
          </label>

          <label className="block">
            Identification Type

            <select
              value={form.identity_type}
              onChange={e =>
                update("identity_type", e.target.value)
              }
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            >
              <option value="MYKAD">MyKad / NRIC</option>
              <option value="PASSPORT">Passport</option>
            </select>
          </label>

          <label className="block">
            {form.identity_type === "MYKAD"
              ? "MyKad Number"
              : "Passport Number"}

            <input
              required
              autoComplete="off"
              value={form.identity_number}
              onChange={e =>
                update("identity_number", e.target.value)
              }
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />
          </label>

          <label className="block">
            Driving Licence Number

            <input
              required
              autoComplete="off"
              value={form.licence_number}
              onChange={e =>
                update("licence_number", e.target.value)
              }
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />
          </label>

          <label className="block">
            Driving Licence Class

            <select
              value={form.licence_class}
              onChange={e =>
                update("licence_class", e.target.value)
              }
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            >
              {["D", "DA", "B", "B2", "OTHER"].map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            Driving Licence Expiry

            <input
              required
              type="date"
              value={form.licence_expiry}
              onChange={e =>
                update("licence_expiry", e.target.value)
              }
              className="mt-2 w-full rounded bg-zinc-800 p-3"
            />
          </label>

          <label className="flex items-start gap-3">
            <input
              required
              type="checkbox"
              checked={form.consent}
              onChange={e =>
                update("consent", e.target.checked)
              }
              className="mt-1"
            />

            <span>
              I consent to Wangsa Auto Trading processing
              my submitted information to arrange and assess
              this test-drive request.
              I understand that my identification details
              will be checked for format only, not independently
              verified against government records.
            </span>
          </label>

          <button
            type="submit"
            disabled={
              submitting ||
              vehiclesLoading ||
              vehicles.length === 0
            }
            className="rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
          >
            {submitting
              ? "Submitting..."
              : "Submit Test Drive Application"}
          </button>
        </form>

        <p role="status" className="mt-6 text-yellow-300">
          {message}
        </p>
      </div>
    </main>
  );
}


export default function TestDriveApplicationPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-black p-10 text-white">
        Loading test drive application...
      </main>
    }>
      <TestDriveApplicationContent />
    </Suspense>
  );
}
