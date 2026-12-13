"use client";

import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { customerText } from "../lib/public-customer-translations";
// WAT_CUSTOMER_I18N_V3
export default function DealerContact() {
  const { lang } = usePublicLanguage();
  const text = customerText(lang);

  return (
    <section className="bg-zinc-950 px-10 py-20 text-white">
      <div className="mx-auto max-w-4xl rounded-2xl bg-zinc-900 p-10">
        <h2 className="mb-6 text-4xl font-bold">{text.dealerInformation}</h2>

        <div className="grid gap-4">
          <p>
            <strong>Business:</strong> Wangsa Auto Trading 王勝車行
          </p>

          <p>
            <strong>Office:</strong> +60 7-431 0046
          </p>

          <p>
            <strong>Office:</strong> +60 7-434 4046
          </p>

          <p>
            <strong>Mobile:</strong> +60 19-758 5987 (Mr. Ong)
          </p>

          <p>
            <strong>Email:</strong> wangsa_auto@outlook.com
          </p>

          <p>
            <strong>Address:</strong> No. 59, Jalan Chengal, Taman Makmur, 83000 Batu Pahat, Johor Darul Ta'zim, Malaysia
          </p>

          <p>
            <strong>Experience:</strong>{text.experienceValue}</p>
        </div>
      </div>
    </section>
  );
}
