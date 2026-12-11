"use client";

import { useState } from "react";
import { rentalDays } from "@/lib/demo-data";
import { translate } from "@/lib/site-language";
import type { CatalogFilters } from "@/lib/catalog-filters";
import { useSitePreferences } from "./site-preferences";

export function CatalogDateBudget({ filters, today }: { filters?: CatalogFilters; today?: string }) {
  const { language } = useSitePreferences();
  const t = (ar: string, en: string) => translate(language, ar, en);
  const [start, setStart] = useState(filters?.start ?? "");
  const [end, setEnd] = useState(filters?.end ?? "");
  const days = rentalDays(start, end);

  return <>
    <label>{t("أول يوم", "First day")}
      <input name="start" type="date" min={today} max={end || undefined} value={start} required={Boolean(end)} onChange={(event) => setStart(event.target.value)} />
    </label>
    <label>{t("آخر يوم", "Last day")}
      <input name="end" type="date" min={start || today} value={end} required={Boolean(start)} onChange={(event) => setEnd(event.target.value)} />
    </label>
    <label>{days ? t("سقف الإيجار للفترة (شيكل)", "Max rental for these dates (ILS)") : t("سقف الإيجار لليوم (شيكل)", "Max daily rental (ILS)")}
      <input name="maxPrice" type="number" inputMode="decimal" min="0" max="999999.99" step="0.01" defaultValue={filters?.maxPrice} />
    </label>
    <p className="catalog-budget-note">{days
      ? t("السقف يحسب إيجار كل الأيام. أجرة التوصيل والإرجاع بتظهر بصفحة الأداة.", "The limit covers rental for all selected days. Delivery and return are shown on the tool page.")
      : t("اختار أول وآخر يوم عشان تبحث عن الأدوات المتاحة بهالفترة.", "Select the first and last days to find tools available for that period.")}</p>
  </>;
}
