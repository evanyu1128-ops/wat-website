"use client";

import { useEffect,useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function DocumentsPage() {

  const [rows,setRows] =
    useState<any[]>([]);

  async function loadData() {

    const { data } =
      await supabase
        .from("vehicle_documents")
        .select("*")
        .order(
          "created_at",
          {
            ascending:false,
          }
        );

    setRows(data ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <main className="min-h-screen bg-black p-10 text-white">

      <h1 className="mb-8 text-5xl font-bold">
        Vehicle Documents
      </h1>

      {rows.map((row)=>(
        <div
          key={row.id}
          className="mb-4 rounded-xl bg-zinc-900 p-6"
        >

          <div className="font-bold">
            {row.stock_no}
          </div>

          <div>
            {row.document_type}
          </div>

          <div>
            {row.document_name}
          </div>

          <div>
            Ref:
            {" "}
            {row.reference_no}
          </div>

          <div>
            Issue:
            {" "}
            {row.issue_date}
          </div>

          <div>
            Expiry:
            {" "}
            {row.expiry_date}
          </div>

          <div>
            Status:
            {" "}
            {row.status}
          </div>

          <div>
            Category:
            {" "}
            {row.category || "N/A"}
          </div>

          <div>
            File:
            {" "}
            {row.file_name || "N/A"}
          </div>

          <div>
            Uploaded By:
            {" "}
            {row.uploaded_by || "N/A"}
          </div>

          <div>
            Document Status:
            {" "}
            {row.document_status || "ACTIVE"}
          </div>

          <div>
            Upload File:
            {" "}
            {row.uploaded_file_name || "NO FILE"}
          </div>

          <div>
            Upload Version:
            {" "}
            {row.uploaded_version || 1}
          </div>

          <div>
            Upload Notes:
            {" "}
            {row.replacement_notes || "-"}
          </div>

          <div>
            Public Visible:
            {" "}
            {row.public_visible
              ? "YES"
              : "NO"}
          </div>

          <div>
            {row.public_visible
              ? (row.file_url || "File Visible")
              : "Contact dealer for more information"
            }
          </div>

        </div>
      ))}

    </main>
  );
}
