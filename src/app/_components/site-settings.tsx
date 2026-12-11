import Link from "next/link";
import { saveSitePreference } from "@/app/actions/preferences";
import { translate, type SitePreferences } from "@/lib/site-language";
import { BrandMark } from "./brand-mark";

export function SiteSettings({ language, theme }: SitePreferences) {
  return (
    <details className="site-settings" suppressHydrationWarning>
      <summary className="site-settings-toggle">
        <span aria-hidden="true">⚙</span>
        {translate(language, "الإعدادات", "Settings")}
      </summary>
      <div className="site-settings-menu">
        <form action={saveSitePreference}>
          <fieldset>
            <legend>{translate(language, "اللغة", "Language")}</legend>
            <button type="submit" name="preference" value="ar" lang="ar" aria-pressed={language === "ar"}>العربية</button>
            <button type="submit" name="preference" value="en" lang="en" aria-pressed={language === "en"}>English</button>
          </fieldset>
        </form>
        <form action={saveSitePreference}>
          <fieldset>
            <legend>{translate(language, "المظهر", "Appearance")}</legend>
            <button type="submit" name="preference" value="light" aria-pressed={theme === "light"}>{translate(language, "نهاري", "Light")}</button>
            <button type="submit" name="preference" value="dark" aria-pressed={theme === "dark"}>{translate(language, "ليلي", "Dark")}</button>
          </fieldset>
        </form>
      </div>
    </details>
  );
}

export function AuthHeader({ preferences }: { preferences: SitePreferences }) {
  return (
    <div className="auth-header">
      <Link href="/" className="auth-brand">
        <BrandMark className="auth-brand-mark" />
        <span><strong>{translate(preferences.language, "عدة محزم", "Eddat Mahzam")}</strong><small>{translate(preferences.language, "EDDAT MAHZAM", "TOOL RENTALS")}</small></span>
      </Link>
      <SiteSettings {...preferences} />
    </div>
  );
}
