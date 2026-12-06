"use client";

import { useEffect,useState } from "react";
import { translations } from "../../lib/language";

export function useLanguage() {

  const [lang,setLang] =
    useState("en");

  useEffect(() => {

    const saved =
      localStorage.getItem("lang");

    if(saved){
      setLang(saved);
    }

  }, []);

  return {
    lang,
    t: translations[
      lang as keyof typeof translations
    ]
  };
}
