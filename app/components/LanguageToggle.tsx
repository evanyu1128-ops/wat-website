"use client";

import { useEffect,useState } from "react";

export default function LanguageToggle() {

  const [lang,setLang] =
    useState("en");

  useEffect(() => {
    const saved =
      localStorage.getItem("lang");

    if(saved) {
      setLang(saved);
    }
  }, []);

  function change(
    language:string
  ) {
    localStorage.setItem(
      "lang",
      language
    );

    location.reload();
  }

  return (
    <div className="fixed right-6 top-6 z-50 flex gap-2">

      <button
        onClick={() =>
          change("en")
        }
        className="rounded bg-zinc-800 px-3 py-2 text-white"
      >
        🇬🇧 EN
      </button>

      <button
        onClick={() =>
          change("ms")
        }
        className="rounded bg-zinc-800 px-3 py-2 text-white"
      >
        🇲🇾 BM
      </button>

    </div>
  );
}
