import type { Metadata } from "next";
import "./globals.css";
import { PublicLanguageProvider } from "./components/PublicLanguageProvider";

export const metadata: Metadata = {
  title: "Wangsa Auto Trading 王勝車行",
  description: "New and Used Vehicle Sales in Batu Pahat, Johor",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <PublicLanguageProvider>
          {children}
        </PublicLanguageProvider>
      </body>
    </html>
  );
}
