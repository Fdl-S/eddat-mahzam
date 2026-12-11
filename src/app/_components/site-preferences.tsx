"use client";

import { createContext, useContext, useLayoutEffect, type ReactNode } from "react";
import { direction, type SitePreferences } from "@/lib/site-language";

const PreferencesContext = createContext<SitePreferences>({ language: "ar", theme: "light" });

export function useSitePreferences() {
  return useContext(PreferencesContext);
}

export function SitePreferencesProvider({ preferences, children }: { preferences: SitePreferences; children: ReactNode }) {
  const { language, theme } = preferences;
  const dir = direction(language);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    document.documentElement.dataset.theme = theme;
  }, [language, dir, theme]);

  return (
    <PreferencesContext.Provider value={preferences}>
      <div className="site-preferences" lang={language} dir={dir} data-theme={theme}>{children}</div>
    </PreferencesContext.Provider>
  );
}
