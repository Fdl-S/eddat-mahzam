import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "./globals.css";
import "./market.css";
import { DemoStoreProvider } from "@/app/_components/demo-store";
import { SitePreferencesProvider } from "@/app/_components/site-preferences";
import { getSitePreferences } from "@/lib/site-preferences";

export const metadata: Metadata = {
  title: "عدة محزم | EDDAT MAHZAM — استأجر الأدوات بالقرب منك",
  description:
    "عدة محزم · كتالوج تأجير الأدوات، مشروع جامعي في بيت لحم، فلسطين.",
  applicationName: "EDDAT MAHZAM",
  openGraph: {
    title: "عدة محزم | EDDAT MAHZAM",
    description: "كل الأدوات التي تحتاجها، من الأشخاص الأقرب إليك.",
    locale: "ar_PS",
    type: "website",
  },
};

async function SiteLayout({ children }: { children: ReactNode }) {
  const preferences = await getSitePreferences();
  return <SitePreferencesProvider preferences={preferences}><DemoStoreProvider>{children}</DemoStoreProvider></SitePreferencesProvider>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body><Suspense fallback={null}><SiteLayout>{children}</SiteLayout></Suspense></body>
    </html>
  );
}
