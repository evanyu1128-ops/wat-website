"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

const BUCKET = "wat-private-documents";

type Vehicle = {
  stock_no: string;
  make: string;
  model: string;
};

type Inspection = {
  id: string;
  stock_no: string;
  inspection_type: string;
  inspection_result: string;
  inspection_date: string | null;
  inspection_reference: string | null;
  inspection_decision_number: string | null;
  document_storage_path: string | null;
  document_sha256: string | null;
  document_verified: boolean;
};

type StoredFile = {
  id: string | null;
  name: string;
};

export default function PuspakomEvidencePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stockNo, setStockNo] = useState("");
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [inspectionId, setInspectionId] = useState("");
  const [filename, setFilename] = useState("");
  const [message, setMessage] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [linking, setLinking] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    malware_scan_result: string;
    scanner_version: string;
    sha256: string;
    file_size_bytes: number;
    elapsed_ms: number;
    database_updated: boolean;
  } | null>(null);


  const [integrityResult, setIntegrityResult] = useState<{
    inspection_id: string;
    integrity_status: string;
    malware_scan_status: string;
    review_status: string;
    expected_sha256: string;
    calculated_sha256: string;
    file_size_bytes: number;
    integrity_checked_at: string;
  } | null>(null);


  async function token() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  }

  async function requireOwner() {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      throw new Error("Owner login required.");
    }

    const { data: owner, error } = await supabase
      .from("wat_admin_users")
      .select("role,active")
      .eq("user_id", userData.user.id)
      .single();

    if (
      error ||
      owner?.role !== "OWNER" ||
      owner.active !== true
    ) {
      throw new Error("Owner authorization required.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        await requireOwner();

        const { data, error } = await supabase
          .from("vehicles_inventory")
          .select("stock_no,make,model")
          .order("stock_no");

        if (error) throw error;

        if (!cancelled) {
          setVehicles(data ?? []);
          setAuthorized(true);
        }

      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Unable to initialize."
          );
        }
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  async function loadEvidence() {
    if (!authorized || !stockNo) {
      setMessage("Select a vehicle first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setIntegrityResult(null);
    setInspections([]);
    setFiles([]);
    setInspectionId("");
    setFilename("");

    try {
      await requireOwner();

      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner session missing.");
      }

      const [inspectionResponse, storageResult] = await Promise.all([
        fetch(
          `/api/vehicle-puspakom?stock_no=${encodeURIComponent(stockNo)}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`
            },
            cache: "no-store"
          }
        ),

        supabase.storage
          .from(BUCKET)
          .list(`${stockNo}/PUSPAKOM`, {
            limit: 100,
            offset: 0
          })
      ]);

      const inspectionResult = await inspectionResponse.json();

      if (
        !inspectionResponse.ok ||
        !inspectionResult.success
      ) {
        throw new Error(
          inspectionResult.error || "Unable to load inspections."
        );
      }

      if (storageResult.error) {
        throw storageResult.error;
      }

      setInspections(inspectionResult.inspections ?? []);

      setFiles(
        (storageResult.data ?? []).filter(
          item =>
            item.id !== null &&
            /^[0-9a-f-]{36}\.pdf$/i.test(item.name)
        )
      );

      setMessage("Inspection records and private PDFs loaded.");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load evidence."
      );
    } finally {
      setLoading(false);
    }
  }



  async function scanActualPdf() {
    if (!inspectionId || scanning) {
      setMessage("Select an inspection first.");
      return;
    }

    setScanning(true);
    setScanResult(null);
    setMessage("Scanning actual private PDF...");

    try {
      await requireOwner();

      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner session missing.");
      }

      const response = await fetch(
        "/api/evidence-malware-scan",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`
          },
          cache: "no-store",
          body: JSON.stringify({
            inspection_id: inspectionId
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
          result.message ||
          "Malware scan failed."
        );
      }

      setScanResult(result);

      setMessage(
        `Actual PDF scan: ${result.malware_scan_result}. ` +
        (result.database_updated
          ? "Database result saved. Review remains BLOCKED."
          : "Database result not saved.")
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Malware scan failed."
      );
    } finally {
      setScanning(false);
    }
  }

  async function verifyIntegrity() {
    if (!authorized || !inspectionId || verifying) {
      setMessage("Select a linked inspection first.");
      return;
    }

    const inspection = inspections.find(
      item => item.id === inspectionId
    );

    if (!inspection?.document_storage_path) {
      setMessage("This inspection has no linked evidence.");
      return;
    }

    setVerifying(true);
    setIntegrityResult(null);
    setMessage("Verifying PDF integrity...");

    try {
      await requireOwner();

      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner session missing.");
      }

      const response = await fetch("/api/evidence-integrity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        cache: "no-store",
        body: JSON.stringify({
          inspection_id: inspectionId
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Integrity verification failed."
        );
      }

      if (
        !result.evidence_security ||
        result.evidence_security.inspection_id !== inspectionId
      ) {
        throw new Error("Unexpected integrity verification response.");
      }

      setIntegrityResult(result.evidence_security);

      setMessage(
        result.message ||
        "Integrity verification completed."
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Integrity verification failed."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function linkEvidence() {
    if (
      !stockNo ||
      !inspectionId ||
      !filename ||
      linking
    ) {
      setMessage("Select an inspection and PDF.");
      return;
    }

    const inspection = inspections.find(
      item => item.id === inspectionId
    );

    if (!inspection) {
      setMessage("Selected inspection not found.");
      return;
    }

    const path = `${stockNo}/PUSPAKOM/${filename}`;

    if (
      inspection.document_storage_path &&
      inspection.document_storage_path !== path
    ) {
      setMessage(
        "This inspection already has different evidence linked."
      );
      return;
    }

    const confirmed = window.confirm(
      `Link private PDF ${filename} to ${stockNo} inspection ${inspectionId}?\n\n` +
      `Inspection result: ${inspection.inspection_result}\n\n` +
      "This does not verify the document or change the inspection result."
    );

    if (!confirmed) return;

    setLinking(true);
    setMessage("");

    try {
      const accessToken = await token();

      if (!accessToken) {
        throw new Error("Owner login required.");
      }

      const response = await fetch("/api/puspakom-evidence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          stock_no: stockNo,
          inspection_id: inspectionId,
          storage_path: path
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Evidence association failed."
        );
      }

      setInspections(current =>
        current.map(item =>
          item.id === inspectionId
            ? {
                ...item,
                document_storage_path:
                  result.evidence.document_storage_path,
                document_sha256:
                  result.evidence.document_sha256,
                document_verified: false
              }
            : item
        )
      );

      setIntegrityResult(null);

      setMessage(
        "Evidence linked successfully. Document verification remains pending."
      );

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to link evidence."
      );
    } finally {
      setLinking(false);
    }
  }

  const selectedInspection = inspections.find(
    item => item.id === inspectionId
  );

  return (
    <main className="min-h-screen bg-black p-6 text-white md:p-10">
      <h1 className="mb-5 text-4xl font-bold">
        PUSPAKOM Evidence Association
      </h1>

      <p className="mb-8 text-zinc-400">
        Link private inspection PDFs to existing inspection records.
        Linking does not verify document authenticity.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <label>
          Vehicle

          <select
            value={stockNo}
            disabled={!authorized}
            onChange={e => {
              setStockNo(e.target.value);
              setIntegrityResult(null);
              setInspections([]);
              setFiles([]);
              setInspectionId("");
              setFilename("");
              setMessage("Click Load Evidence.");
            }}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            <option value="">Select Vehicle</option>

            {vehicles.map(vehicle => (
              <option
                key={vehicle.stock_no}
                value={vehicle.stock_no}
              >
                {vehicle.stock_no} - {vehicle.make} {vehicle.model}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <button
            type="button"
            onClick={loadEvidence}
            disabled={!authorized || !stockNo || loading}
            className="rounded bg-blue-600 px-6 py-3 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load Evidence"}
          </button>
        </div>

        <label>
          Inspection Record

          <select
            value={inspectionId}
            onChange={e => {
              setInspectionId(e.target.value);
              setIntegrityResult(null);
            }}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            <option value="">Select Inspection</option>

            {inspections.map(record => (
              <option key={record.id} value={record.id}>
                {record.inspection_type}
                {" | "}
                {record.inspection_result}
                {" | "}
                {record.inspection_date || "No Date"}
                {" | "}
                {record.id.slice(0, 8)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Private PUSPAKOM PDF

          <select
            value={filename}
            onChange={e => setFilename(e.target.value)}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          >
            <option value="">Select PDF</option>

            {files.map(file => (
              <option key={file.name} value={file.name}>
                {file.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedInspection && (
        <section className="mt-8 rounded-xl bg-zinc-900 p-6">
          <h2 className="mb-4 text-xl font-bold">
            Selected Inspection
          </h2>

          <p>Inspection ID: {selectedInspection.id}</p>
          <p>Type: {selectedInspection.inspection_type}</p>
          <p>Result: {selectedInspection.inspection_result}</p>

          <p className="mt-3 break-all">
            Existing Evidence:
            {" "}
            {selectedInspection.document_storage_path || "None"}
          </p>

          <p className="mt-3 break-all">
            SHA-256:
            {" "}
            {selectedInspection.document_sha256 || "Not recorded"}
          </p>

          <p className="mt-3">
            Verification:
            {" "}
            {selectedInspection.document_verified
              ? "VERIFIED"
              : "NOT VERIFIED"}
          </p>
        </section>
      )}

      <button
        type="button"
        onClick={linkEvidence}
        disabled={
          !authorized ||
          !inspectionId ||
          !filename ||
          linking
        }
        className="mt-8 rounded bg-green-600 px-8 py-3 font-bold disabled:opacity-50"
      >
        {linking ? "Linking..." : "Confirm Evidence Association"}
      </button>


      <section className="mt-8 rounded-xl border border-zinc-700 bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Evidence Security
        </h2>

        <p className="mb-4 text-sm text-zinc-400">
          SHA-256 checks file integrity only.
          Malware scanning and document approval are separate.
        </p>

        <button
          type="button"
          onClick={verifyIntegrity}
          disabled={
            !authorized ||
            !selectedInspection?.document_storage_path ||
            verifying ||
            linking
          }
          className="rounded bg-blue-600 px-6 py-3 font-bold disabled:opacity-50"
        >
          {verifying
            ? "Verifying..."
            : "Verify SHA-256 Integrity"}
        </button>

        {integrityResult &&
          integrityResult.inspection_id === inspectionId && (
          <div className="mt-6 space-y-3 rounded-lg bg-zinc-800 p-5">
            <p>
              Integrity:
              {" "}
              <strong>{integrityResult.integrity_status}</strong>
            </p>

            <p>
              Malware Scan:
              {" "}
              <strong>{integrityResult.malware_scan_status}</strong>
            </p>

            <p>
              Review:
              {" "}
              <strong>{integrityResult.review_status}</strong>
            </p>

            <p>
              File Size:
              {" "}
              {integrityResult.file_size_bytes} bytes
            </p>

            <p className="break-all text-sm">
              Expected SHA-256:
              {" "}
              {integrityResult.expected_sha256}
            </p>

            <p className="break-all text-sm">
              Calculated SHA-256:
              {" "}
              {integrityResult.calculated_sha256}
            </p>

            <p className="text-sm text-zinc-400">
              Checked:
              {" "}
              {integrityResult.integrity_checked_at}
            </p>

            <p className="font-bold text-yellow-300">
              Approval remains blocked until malware scanning
              and an authorized evidence review are completed.
            </p>
          </div>
        )}
      </section>


      <section className="mt-8 rounded-xl border border-zinc-700 bg-zinc-900 p-6">
        <h2 className="mb-4 text-2xl font-bold">
          Actual PDF Malware Scan
        </h2>

        <p className="mb-4 text-sm text-zinc-400">
          Scans the actual private evidence using native ClamAV.
          This test does not update database scan status or approve evidence.
        </p>

        <button
          type="button"
          onClick={scanActualPdf}
          disabled={
            !authorized ||
            !selectedInspection?.document_storage_path ||
            scanning ||
            verifying
          }
          className="rounded bg-blue-600 px-6 py-3 font-bold disabled:opacity-50"
        >
          {scanning ? "Scanning..." : "Scan Actual PDF"}
        </button>

        {scanResult && (
          <div className="mt-5 space-y-2 rounded bg-zinc-800 p-5">
            <p>
              Malware Scan Result:
              {" "}
              <strong>{scanResult.malware_scan_result}</strong>
            </p>

            <p>
              Scanner:
              {" "}
              {scanResult.scanner_version}
            </p>

            <p>
              File Size:
              {" "}
              {scanResult.file_size_bytes} bytes
            </p>

            <p>
              Duration:
              {" "}
              {scanResult.elapsed_ms} ms
            </p>

            <p className="break-all text-sm">
              SHA-256:
              {" "}
              {scanResult.sha256}
            </p>

            <p className="font-bold text-yellow-300">
              {scanResult.database_updated
                ? "Database scan result saved."
                : "Database scan result not saved."}
              {" "}
              Evidence review remains BLOCKED.
            </p>
          </div>
        )}
      </section>

      <p role="status" className="mt-6 text-yellow-300">
        {message}
      </p>
    </main>
  );
}
