"use client";

import { createContext,useContext,useEffect,useState } from "react";

const LanguageContext =
  createContext<any>(null);

export function PublicLanguageProvider(
  { children }:{ children: React.ReactNode }
) {

  const [lang,setLang] =
    useState("en");

  useEffect(() => {

    const saved =
      localStorage.getItem("public_lang");

    if(saved){
      setLang(saved);
    }

  }, []);

  function changeLanguage(
    language:string
  ) {
    localStorage.setItem(
      "public_lang",
      language
    );

    setLang(language);
  }

  return (
    <LanguageContext.Provider
      value={{
        lang,
        changeLanguage
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function usePublicLanguage() {
  return useContext(LanguageContext);
}
