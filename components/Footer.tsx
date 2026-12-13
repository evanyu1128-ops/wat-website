"use client";

import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { customerText } from "../lib/public-customer-translations";
// WAT_CUSTOMER_I18N_V3
export default function Footer() {
  const { lang } = usePublicLanguage();
  const text = customerText(lang);

  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 py-12 text-center text-zinc-400">
      <div className="mx-auto max-w-6xl">
        <h3 className="mb-4 text-2xl font-bold text-white">
          Wangsa Auto Trading 王勝車行
        </h3>

        <p>
          No. 59, Jalan Chengal, Taman Makmur,
          83000 Batu Pahat, Johor
        </p>

        <p className="mt-2">
          wangsa_auto@outlook.com
        </p>

        <p className="mt-2">
          +60 19-758 5987
        </p>

        <p className="mt-8 text-sm text-zinc-500">
          © 2026 Wangsa Auto Trading. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
