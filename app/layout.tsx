import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("theme")==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL("https://theamrelhady.com"),
  title: "Amr Elhady",
  description: "Researching and building agents, evals, and benchmarks.",
  openGraph: {
    title: "Amr Elhady",
    description: "Researching and building agents, evals, and benchmarks.",
    url: "https://theamrelhady.com",
    siteName: "Amr Elhady",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased transition-colors duration-200 selection:bg-[#171614]/10 dark:selection:bg-[#eceae4]/15">
        {children}
      </body>
    </html>
  );
}
