"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

type Language = "en" | "ms";

type LanguageContextValue = {
  lang: Language;
  changeLanguage: (language: Language) => void;
};

const LanguageContext =
  createContext<LanguageContextValue>({
    lang: "en",
    changeLanguage: () => {}
  });

export function PublicLanguageProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("public_lang");

      if (saved === "en" || saved === "ms") {
        setLang(saved);
      }
    } catch {
      // Continue with English if storage is unavailable.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function changeLanguage(language: Language) {
    if (language !== "en" && language !== "ms") return;

    try {
      localStorage.setItem("public_lang", language);
    } catch {
      // Language still changes for the current session.
    }

    setLang(language);
  }

  return (
    <LanguageContext.Provider value={{
      lang,
      changeLanguage
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function usePublicLanguage() {
  return useContext(LanguageContext);
}
