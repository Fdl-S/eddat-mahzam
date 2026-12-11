import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { SITE_LANGUAGE_COOKIE, SITE_THEME_COOKIE, type SitePreferences } from "./site-language";

export const getSitePreferences = cache(async (): Promise<SitePreferences> => {
  const jar = await cookies();
  return {
    language: jar.get(SITE_LANGUAGE_COOKIE)?.value === "en" ? "en" : "ar",
    theme: jar.get(SITE_THEME_COOKIE)?.value === "dark" ? "dark" : "light",
  };
});
