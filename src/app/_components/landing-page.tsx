import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { DEFAULT_TOOLS } from "@/lib/demo-data";
import { publicCatalog } from "@/lib/local-market";
import { translate } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { CatalogSearch } from "./catalog-search";
import { MahzamButton } from "./mahzam-launcher";
import { MarketCatalog, ToolMedia } from "./market-catalog";
import { MarketFrame } from "./market-frame";

async function HomeCatalog() {
  await connection();
  return <MarketCatalog compact tools={publicCatalog()} />;
}

export async function LandingPage() {
  const { language } = await getSitePreferences();
  const t = (ar: string, en: string) => translate(language, ar, en);
  const heroTool = DEFAULT_TOOLS.find(({ id }) => id === "drill")!;
  return <MarketFrame><main>
    <section className="market-hero"><div className="market-container market-hero-inner">
      <div><p className="market-kicker">{t("تأجير الأدوات · بيت لحم، فلسطين", "Tool rentals · Bethlehem, Palestine")}</p><h1>{t("العدّة اللي بتحتاجها،", "The tools you need,")}<br /><span>{t("استأجرها وقت الحاجة.", "when you need them.")}</span></h1><p>{t("اعثر على أداتك حسب نوع الشغل والمدينة، وحدّد الاستلام أو التوصيل من صفحة الأداة.", "Find the right tool by job and city, then choose pickup or delivery on the tool page.")}</p><div className="market-actions"><a className="market-button" href="#catalog">{t("تصفّح الأدوات", "Browse tools")}</a><Link className="market-button market-secondary" href="/auth/signup?role=owner" prefetch={false}>{t("اعرض أداتك", "List your tool")}</Link></div></div>
      <div className="market-hero-photo"><ToolMedia tool={heroTool} large /></div>
      <CatalogSearch />
    </div></section>
    <Suspense fallback={<MarketCatalog compact tools={DEFAULT_TOOLS} />}><HomeCatalog /></Suspense>
    <section className="market-container market-assistant"><div><h2>{t("احكي مع محزم", "Chat with Mahzam")}</h2><p>{t("اسأل عن الأداة المناسبة أو عن خطوات التأجير وعرض الأدوات والتوصيل.", "Ask which tool fits your job, or how to rent, list, or deliver tools.")}</p></div><MahzamButton className="market-button market-accent" /></section>
  </main></MarketFrame>;
}
