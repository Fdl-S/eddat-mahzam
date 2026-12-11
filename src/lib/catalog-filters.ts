import { DEFAULT_CATEGORIES, DEMO_CITIES, rentalDays, type ToolListing } from "./demo-data";
import { toolCopy } from "./catalog-language";

export type RentalRange = { start: string; end: string; days: number };
export type CatalogFilters = {
  q?: string;
  category?: string;
  city?: string;
  sort?: "low" | "high";
  start?: string;
  end?: string;
  maxPrice?: string;
};
export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export function marketToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Hebron", year: "numeric", month: "2-digit", day: "2-digit" }).format();
}

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().startsWith(value);
}

export function rentalRange(start: string, end: string, today: string): RentalRange | undefined {
  if (!isDate(start) || !isDate(end) || start < today || end < start) return;
  return { start, end, days: rentalDays(start, end) };
}

export function parseBudget(value: string): number | undefined {
  const decimal = value.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15)).replace("٫", ".");
  if (/^\d{1,6}(?:\.\d{1,2})?$/.test(decimal)) return Math.round(Number(decimal) * 100);
}

export function readCatalogFilters(params: CatalogSearchParams, today: string) {
  const first = (key: keyof CatalogFilters) => typeof params[key] === "string" ? params[key].trim() : "";
  const q = first("q").slice(0, 120);
  const category = first("category");
  const city = first("city");
  const sort = first("sort");
  const start = first("start");
  const end = first("end");
  const maxPrice = first("maxPrice");
  const range = rentalRange(start, end, today);
  const budget = parseBudget(maxPrice);
  const filters: CatalogFilters = {
    q: q || undefined,
    city: DEMO_CITIES.includes(city) ? city : undefined,
    category: DEFAULT_CATEGORIES.some(({ id }) => category === id) ? category : undefined,
    sort: sort === "low" || sort === "high" ? sort : undefined,
    start: range?.start,
    end: range?.end,
    maxPrice: budget === undefined ? undefined : String(budget / 100),
  };
  const invalidDates = Boolean((start || end) && !range);
  const invalidBudget = Boolean(maxPrice && budget === undefined);
  return { filters, range, budget, invalidDates, invalidBudget };
}

export function catalogHref(filters: CatalogFilters) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) if (value) query.set(name, value);
  return query.size ? `/explore?${query}` : "/explore";
}

function normalizeQuery(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[ـ\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/دريل|شنيور|\bdrills?\b/g, "مثقاب");
}

export function matchesCatalogQuery(tool: ToolListing, q: string) {
  const search = normalizeQuery(q.trim());
  if (!search) return true;
  return [tool, toolCopy("en", tool)].some(({ name, description }) =>
    normalizeQuery(`${name} ${description}`).includes(search));
}
