"use client";

import Image from "next/image";
import Form from "next/form";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DEFAULT_CATEGORIES, DEMO_CITIES, formatIls, type ToolListing } from "@/lib/demo-data";
import { DEMO_TOOL_PHOTOS } from "@/lib/demo-tool-photos";
import { toolCopy } from "@/lib/catalog-language";
import { matchesCatalogQuery, type CatalogFilters, type RentalRange } from "@/lib/catalog-filters";
import { categoryName, cityName, translate } from "@/lib/site-language";
import { useSitePreferences } from "./site-preferences";
import { CatalogDateBudget } from "./catalog-date-budget";

export function ToolMedia({ tool, large = false }: { tool: ToolListing; large?: boolean }) {
  const { language } = useSitePreferences();
  const [failed, setFailed] = useState("");
  const image = tool.imageUrl || DEMO_TOOL_PHOTOS[tool.id];
  const { name } = toolCopy(language, tool);
  return <div className={`market-tool-media${large ? " market-tool-media-large" : ""}`}>
    {image && image !== failed ? <Image src={image} alt={name} fill unoptimized sizes={large ? "(max-width: 720px) 100vw, 55vw" : "(max-width: 720px) 50vw, 25vw"} onError={() => setFailed(image)} /> : <span aria-hidden="true">{tool.icon}</span>}
  </div>;
}

type CatalogProps = {
  tools: ToolListing[];
  filters?: CatalogFilters;
  compact?: boolean;
  today?: string;
  range?: RentalRange;
  budget?: number;
  invalidDates?: boolean;
  invalidBudget?: boolean;
};

export function MarketCatalog({ tools, filters = {}, compact = false, today, range, budget, invalidDates, invalidBudget }: CatalogProps) {
  const { language } = useSitePreferences();
  const t = (ar: string, en: string) => translate(language, ar, en);
  const [category, setCategory] = useState(filters.category ?? "");
  const [city, setCity] = useState(filters.city ?? "");
  const [q, setQ] = useState(filters.q ?? "");
  const [sort, setSort] = useState(filters.sort ?? "");
  const [showAll, setShowAll] = useState(false);
  const [reset, setReset] = useState(0);
  const days = range?.days ?? 1;
  const filtered = useMemo(() => {
    const matches = tools.filter((tool) => tool.available && (!category || tool.categoryId === category)
      && (!city || tool.city === city) && (budget === undefined || tool.dailyPriceAgorot * days <= budget)
      && matchesCatalogQuery(tool, q));
    if (sort === "low") matches.sort((a, b) => a.dailyPriceAgorot - b.dailyPriceAgorot);
    if (sort === "high") matches.sort((a, b) => b.dailyPriceAgorot - a.dailyPriceAgorot);
    if (!sort) matches.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return matches;
  }, [tools, q, city, category, sort, days, budget]);
  const shown = compact && !showAll ? filtered.slice(0, 8) : filtered;
  return <section id="catalog" className="market-container market-catalog" aria-labelledby="catalog-title">
    <div className="market-section-head"><h2 id="catalog-title">{t("كتالوج الأدوات", "Tool catalog")}</h2><span role="status">{filtered.length} {t("أداة", filtered.length === 1 ? "tool" : "tools")}</span></div>
    <div className="market-chips" role="group" aria-label={t("تصنيفات الأدوات", "Tool categories")}>
      <button type="button" aria-pressed={category === ""} onClick={() => setCategory("")}>{t("كل الأدوات", "All tools")}</button>
      {DEFAULT_CATEGORIES.map((item) => <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)}><span aria-hidden="true">{item.icon}</span>{categoryName(language, item)}</button>)}
    </div>
    {!compact && <div className="market-filters"><label>{t("البحث", "Search")}<input type="search" value={q} onChange={(event) => setQ(event.target.value)} placeholder={t("ابحث عن أداة", "Find a tool")} /></label><label>{t("المدينة", "City")}<select value={city} onChange={(event) => setCity(event.target.value)}><option value="">{t("كل المدن", "All cities")}</option>{DEMO_CITIES.map((item) => <option key={item} value={item}>{cityName(language, item)}</option>)}</select></label><label>{t("ترتيب السعر", "Sort by price")}<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="">{t("مقترح", "Recommended")}</option><option value="low">{t("الأقل سعرًا", "Lowest first")}</option><option value="high">{t("الأعلى سعرًا", "Highest first")}</option></select></label></div>}
    {!compact && <Form action="/explore" prefetch={false} className="market-budget market-filters" aria-label={t("التواريخ والميزانية", "Dates and budget")}>
      <input type="hidden" name="q" value={q} /><input type="hidden" name="city" value={city} />
      <input type="hidden" name="category" value={category} /><input type="hidden" name="sort" value={sort} />
      <CatalogDateBudget key={reset} filters={filters} today={today} />
      <div className="market-actions"><button className="market-button" type="submit">{t("طبّق الفلاتر", "Apply filters")}</button>
        <Link className="market-button market-secondary" href="/explore" prefetch={false} onClick={() => {
          setQ("");
          setCity("");
          setCategory("");
          setSort("");
          setReset((value) => value + 1);
        }}>{t("امسح الفلاتر", "Clear filters")}</Link></div>
      {invalidDates && <p className="market-alert" role="alert">{t("اختار تاريخين صحيحين، من اليوم وطالع.", "Choose two valid dates, starting no earlier than today.")}</p>}
      {invalidBudget && <p className="market-alert" role="alert">{t("اكتب مبلغًا صحيحًا بالشيكل.", "Enter a valid amount in ILS.")}</p>}
    </Form>}
    {shown.length ? <div className="market-card-grid">{shown.map((tool) => {
      const copy = toolCopy(language, tool);
      const href = range ? { pathname: `/tools/${tool.id}`, query: { start: range.start, end: range.end } } : `/tools/${tool.id}`;
      return <article className="market-tool-card" key={tool.id}><Link href={href} prefetch={false}><ToolMedia tool={tool} /><div className="market-tool-copy"><small><bdi>{copy.city}</bdi> · <bdi>{copy.area}</bdi></small><h3 dir="auto">{copy.name}</h3><strong>{formatIls(tool.dailyPriceAgorot)} <small>{t("/ اليوم", "/ day")}</small></strong>
        {range && <p className="market-range-price">{t("إيجار الفترة", "Rental for these dates")} <b>{formatIls(tool.dailyPriceAgorot * days)}</b></p>}
      </div></Link></article>;
    })}</div> : <p className="market-empty">{t("ما في أدوات مطابقة. جرّب تصنيف أو كلمة ثانية.", "No matching tools. Try a different category or search term.")}</p>}
    {compact && !showAll && filtered.length > shown.length && <button className="market-button market-more" onClick={() => setShowAll(true)} type="button">{t("عرض باقي الأدوات", "Show more tools")}</button>}
  </section>;
}
