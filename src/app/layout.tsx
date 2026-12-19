import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import NotifyBanner from "./components/NotifyBanner";
import ReferralCapture from "./components/ReferralCapture";
import { getLocale } from "@/i18n/server";
import { dirOf } from "@/i18n/locales";
import "./globals.css";
import "./theme.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LuxChain",
  description: "LuxChain : parrainage, minage et paiements en crypto",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await getLocale();
  const theme = (await cookies()).get("lc_theme")?.value === "dark" ? "dark" : "light";

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      data-theme={theme}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NotifyBanner />
        <ReferralCapture />
        {children}
      </body>
    </html>
  );
}
