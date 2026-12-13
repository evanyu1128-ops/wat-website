"use client";

import Navbar from "../../components/Navbar";
import { usePublicLanguage } from "../components/PublicLanguageProvider";
import { publicPageText } from "../../lib/public-translations";

export default function ContactPage() {
  const { lang } = usePublicLanguage();
  const text = publicPageText(lang);

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="mx-auto max-w-5xl px-10 py-16">
        <h1 className="mb-8 text-5xl font-bold">
          {text.contactTitle}
        </h1>

        <div className="space-y-6 text-lg">
          <a href="tel:+6074310046" className="block hover:text-blue-400">
            {text.office}: +60 7-431 0046
          </a>

          <a href="tel:+6074344046" className="block hover:text-blue-400">
            {text.office}: +60 7-434 4046
          </a>

          <a
            href="https://wa.me/60197585987"
            target="_blank"
            rel="noopener noreferrer"
            className="block hover:text-green-400"
          >
            WhatsApp: +60 19-758 5987
          </a>

          <a
            href="mailto:wangsa_auto@outlook.com"
            className="block hover:text-blue-400"
          >
            wangsa_auto@outlook.com
          </a>

          <p>
            {text.address}:
            <br />
            No. 59, Jalan Chengal,
            Taman Makmur,
            83000 Batu Pahat,
            Johor, Malaysia
          </p>

          <a
            href="https://maps.google.com/?q=59+Jalan+Chengal+Batu+Pahat"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-lg bg-white px-5 py-3 font-bold text-black"
          >
            {text.openMaps}
          </a>
        </div>
      </div>
    </main>
  );
}
