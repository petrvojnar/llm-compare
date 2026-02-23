import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LLM Compare – Porovnání AI modelů",
  description: "Porovnejte odpovědi 6 LLM modelů na stejný prompt",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  );
}
