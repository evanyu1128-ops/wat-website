"use client";

import Navbar from "../../components/Navbar";
import { usePublicLanguage } from "../components/PublicLanguageProvider";
import { publicPageText } from "../../lib/public-translations";

export default function AboutPage() {
  const { lang } = usePublicLanguage();
  const text = publicPageText(lang);

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="mx-auto max-w-5xl px-10 py-16">
        <h1 className="mb-8 text-5xl font-bold">
          {text.aboutTitle}
        </h1>

        <p className="mb-6 text-lg text-zinc-300">
          {text.aboutIntro}
        </p>

        <p className="mb-6 text-zinc-400">
          {text.aboutServices}
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {text.services.map(service => (
            <div
              key={service}
              className="rounded-xl bg-zinc-900 p-6"
            >
              {service}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
