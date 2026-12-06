import { supabase } from "../../../lib/supabase";

export default async function LoanApplicationsPage() {
  const { data } = await supabase
    .from("loan_applications")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-5xl font-bold">
        Loan Applications
      </h1>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-zinc-900">
              <th className="p-4 text-left">
                Customer
              </th>
              <th className="p-4 text-left">
                Vehicle
              </th>
              <th className="p-4 text-left">
                Phone
              </th>
              <th className="p-4 text-left">
                Income
              </th>
              <th className="p-4 text-left">
                Bank
              </th>
            </tr>
          </thead>

          <tbody>
            {(data ?? []).map((row) => (
              <tr
                key={row.id}
                className="border-b border-zinc-800"
              >
                <td className="p-4">
                  {row.customer_name}
                </td>

                <td className="p-4">
                  {row.vehicle}
                </td>

                <td className="p-4">
                  {row.phone}
                </td>

                <td className="p-4">
                  {row.monthly_income}
                </td>

                <td className="p-4">
                  {row.preferred_bank}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
