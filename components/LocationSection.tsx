"use client";

import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { customerText } from "../lib/public-customer-translations";
// WAT_CUSTOMER_I18N_V3
export default function LocationSection() {
  const { lang } = usePublicLanguage();
  const text = customerText(lang);

  return (
    <section className="bg-black px-10 py-20 text-white">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-8 text-5xl font-bold">{text.visitUs}</h2>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-zinc-900 p-8">
            <h3 className="mb-4 text-2xl font-bold">{text.businessHours}</h3>

            <p>{text.weekdays}</p>
            <p>{text.sunday}</p>

            <div className="mt-6">
              <p>
                <strong>Office:</strong> +60 7-431 0046
              </p>

              <p>
                <strong>Office:</strong> +60 7-434 4046
              </p>

              <p>
                <strong>Mobile:</strong> +60 19-758 5987
              </p>

              <p>
                <strong>Email:</strong> wangsa_auto@outlook.com
              </p>

              <p>
                <strong>Address:</strong> No. 59, Jalan Chengal, Taman Makmur, 83000 Batu Pahat, Johor
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl">
            <iframe
              src="https://maps.google.com/maps?q=Batu%20Pahat%20Johor&t=&z=13&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
