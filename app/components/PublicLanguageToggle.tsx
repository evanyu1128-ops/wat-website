"use client";

import { usePublicLanguage } from "./PublicLanguageProvider";

export default function PublicLanguageToggle() {

  const {
    lang,
    changeLanguage
  } = usePublicLanguage();

  return (
    <div className="flex gap-2">

      <button
        onClick={() => changeLanguage("en")}
        className={
          lang==="en"
          ? "rounded bg-white px-3 py-1 text-black"
          : "rounded border px-3 py-1"
        }
      >
        🇬🇧 EN
      </button>

      <button
        onClick={() => changeLanguage("ms")}
        className={
          lang==="ms"
          ? "rounded bg-white px-3 py-1 text-black"
          : "rounded border px-3 py-1"
        }
      >
        🇲🇾 BM
      </button>

    </div>
  );
}
