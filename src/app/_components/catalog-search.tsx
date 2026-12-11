"use client";

import Form from "next/form";
import { DEMO_CITIES } from "@/lib/demo-data";
import { categoryName, cityName, translate } from "@/lib/site-language";
import { useDemoStore } from "./demo-store";
import { useSitePreferences } from "./site-preferences";
import { CatalogDateBudget } from "./catalog-date-budget";

export function CatalogSearch() {
  const { data } = useDemoStore();
  const { language } = useSitePreferences();
  const t = (ar: string, en: string) => translate(language, ar, en);

  return (
    <Form action="/explore" prefetch={false} className="catalog-search" role="search" aria-label={t("البحث في الأدوات", "Search the catalog")}>
      <label className="catalog-search-field">
        <span className="catalog-search-icon" aria-hidden="true" />
        <span className="sr-only">{t("ابحث عن أداة", "Find a tool")}</span>
        <input name="q" type="search" placeholder={t("ابحث عن أداة، مثل دريل أو سلّم", "Search for a tool, such as a drill or ladder")} maxLength={120} />
      </label>
      <button className="catalog-search-submit" type="submit">{t("بحث", "Search")}</button>
      <details className="catalog-search-details">
        <summary className="catalog-search-toggle"><span aria-hidden="true" />{t("فلترة", "Filters")}</summary>
        <div className="catalog-search-filters">
          <label>
            {t("التصنيف", "Category")}
            <select name="category" defaultValue="">
              <option value="">{t("كل التصنيفات", "All categories")}</option>
              {data.categories.map((category) => <option key={category.id} value={category.id}>{categoryName(language, category)}</option>)}
            </select>
          </label>
          <label>
            {t("المدينة", "City")}
            <select name="city" defaultValue="">
              <option value="">{t("كل المدن", "All cities")}</option>
              {DEMO_CITIES.map((city) => <option key={city} value={city}>{cityName(language, city)}</option>)}
            </select>
          </label>
          <label>
            {t("ترتيب السعر", "Sort by price")}
            <select name="sort" defaultValue="">
              <option value="">{t("مقترح", "Recommended")}</option>
              <option value="low">{t("الأقل سعرًا", "Lowest first")}</option>
              <option value="high">{t("الأعلى سعرًا", "Highest first")}</option>
            </select>
          </label>
          <CatalogDateBudget />
        </div>
      </details>
    </Form>
  );
}
