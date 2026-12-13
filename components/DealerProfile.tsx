"use client";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { customerText } from "../lib/public-customer-translations";
export default function DealerProfile() {
  const { lang } = usePublicLanguage();
  const text = customerText(lang);




  return (
    <section className="bg-zinc-950 px-10 py-20 text-white">
      <div className="mx-auto max-w-5xl">

        <h2 className="mb-6 text-5xl font-bold">
          {
            lang === "ms"
              ? "Mengapa Pilih Wangsa Auto Trading 王勝車行"
              : "Why Choose Wangsa Auto Trading 王勝車行"
          }
        </h2>

        <div className="grid gap-8 md:grid-cols-3">

          <div className="rounded-xl bg-zinc-900 p-6">

            <h3 className="mb-3 text-xl font-bold">
              {
                lang === "ms"
                  ? "Lebih 40 Tahun Pengalaman"
                  : "Over 40 Years Experience"
              }
            </h3>

            <p className="text-zinc-400">
              {
                lang === "ms"
                  ? "Pengedar automotif dipercayai di Batu Pahat."
                  : "Trusted automotive dealer serving Batu Pahat customers."
              }
            </p>

          </div>

          <div className="rounded-xl bg-zinc-900 p-6">

            <h3 className="mb-3 text-xl font-bold">
              {
                lang === "ms"
                  ? "Pembiayaan & Insurans"
                  : "Financing & Insurance"
              }
            </h3>

            <p className="text-zinc-400">
              {
                lang === "ms"
                  ? "Bantuan permohonan pinjaman dan insurans."
                  : "Assistance with financing applications and insurance arrangements."
              }
            </p>

          </div>

          <div className="rounded-xl bg-zinc-900 p-6">

            <h3 className="mb-3 text-xl font-bold">
              {
                lang === "ms"
                  ? "Tukar Beli Diterima"
                  : "Trade-Ins Welcome"
              }
            </h3>

            <p className="text-zinc-400">
              {
                lang === "ms"
                  ? "Sumber kenderaan, tukar beli, pemeriksaan dan pertukaran hak milik."
                  : "Vehicle sourcing, trade-ins, inspections and ownership transfers."
              }
            </p>

          </div>

        </div>

      </div>
    </section>
  );
}
