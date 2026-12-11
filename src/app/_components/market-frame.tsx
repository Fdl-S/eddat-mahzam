import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { logoutAction } from "@/app/actions/auth";
import { currentActor } from "@/lib/local-session";
import { roleName, translate, type SiteLanguage } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { BrandMark } from "./brand-mark";
import { MahzamButton, MahzamLauncher } from "./mahzam-launcher";
import { SiteSettings } from "./site-settings";

export const SUPPORT_EMAIL = "fsfsol12@gmail.com";

function MarketBrand({ language }: { language: SiteLanguage }) {
  return <Link className="brand" href="/" aria-label={translate(language, "عدة محزم، الرئيسية", "Eddat Mahzam, home")}><BrandMark /><span className="brand-copy"><strong>{translate(language, "عدة محزم", "Eddat Mahzam")}</strong><small>{translate(language, "EDDAT MAHZAM", "TOOL RENTALS")}</small></span></Link>;
}

async function HeaderAccount({ language }: { language: SiteLanguage }) {
  const actor = await currentActor();
  return <div className="market-header-account">
    {actor ? <>
      <Link className="market-identity" href="/account" prefetch={false}>
        <bdi>{actor.name}</bdi><small>{roleName(language, actor.role)}</small>
      </Link>
      <form action={logoutAction}>
        <button className="market-button market-secondary market-sign-out" type="submit">{translate(language, "تسجيل خروج", "Sign out")}</button>
      </form>
    </> : <Link className="market-button" href="/account" prefetch={false}>{translate(language, "حسابي", "My account")}</Link>}
  </div>;
}

export async function MarketFrame({ children, showChat = true }: { children: ReactNode; showChat?: boolean }) {
  const preferences = await getSitePreferences();
  const { language } = preferences;
  const t = (ar: string, en: string) => translate(language, ar, en);
  return <div className="market-frame">
    <header className="market-header"><div className="market-container market-header-inner">
      <MarketBrand language={language} />
      <nav aria-label={t("التنقل الرئيسي", "Main navigation")}><Link href="/">{t("الرئيسية", "Home")}</Link><Link href="/explore">{t("الأدوات", "Tools")}</Link><Link href="/help">{t("المساعدة", "Help")}</Link></nav>
      <div className="market-header-actions">
        <SiteSettings {...preferences} />
        <Suspense fallback={null}><HeaderAccount language={language} /></Suspense>
      </div>
    </div></header>
    {children}
    <footer className="market-footer"><div className="market-container market-footer-inner">
      <div className="market-footer-brand brand-inverted"><MarketBrand language={language} /><p>{t("بيت لحم، فلسطين", "Bethlehem, Palestine")}</p></div>
      <nav aria-label={t("تصفّح", "Browse")}><Link href="/">{t("الرئيسية", "Home")}</Link><Link href="/explore">{t("الكتالوج", "Catalog")}</Link><Link href="/auth/signup?role=owner" prefetch={false}>{t("لأصحاب الأدوات", "For merchants")}</Link><Link href="/auth/signup?role=delivery" prefetch={false}>{t("لمقدمي التوصيل", "For couriers")}</Link>{showChat ? <MahzamButton className="market-footer-chat" label={t("مساعد محزم", "Mahzam assistant")} /> : <Link href="/mahzam">{t("مساعد محزم", "Mahzam assistant")}</Link>}</nav>
      <nav aria-label={t("المساعدة والمعلومات", "Help and information")}><a href={`mailto:${SUPPORT_EMAIL}`}>{t("تواصل معنا", "Contact us")}</a><Link href="/help#terms">{t("الشروط والأحكام", "Terms and conditions")}</Link><Link href="/help#privacy">{t("سياسة الخصوصية", "Privacy policy")}</Link></nav>
    </div></footer>
    {showChat && <MahzamLauncher />}
  </div>;
}
