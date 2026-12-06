"use client";

import Link from "next/link";
import PublicLanguageToggle from "../app/components/PublicLanguageToggle";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";

export default function Navbar() {

  const { lang } =
    usePublicLanguage();

  return (
    <nav className="border-b border-zinc-800 bg-black text-white">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

        <Link
          href="/"
          className="text-2xl font-bold"
        >
          Wangsa Auto Trading 王勝車行
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">

          <Link href="/">
            {lang==="ms"
              ? "Utama"
              : "Home"}
          </Link>

          <Link href="/vehicles">
            {lang==="ms"
              ? "Kenderaan"
              : "Vehicles"}
          </Link>

          <Link href="/about">
            {lang==="ms"
              ? "Tentang Kami"
              : "About"}
          </Link>

          <Link href="/contact">
            {lang==="ms"
              ? "Hubungi"
              : "Contact"}
          </Link>

          <PublicLanguageToggle />

        </div>

      </div>

    </nav>
  );
}
