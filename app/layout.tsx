import type { Metadata } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
