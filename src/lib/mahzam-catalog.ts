import { parseBudget } from "./catalog-filters";
import { DEMO_CITIES } from "./demo-data";
import { normalizeMahzamInput } from "./mahzam";
import { cityName } from "./site-language";

export const drillWords = /دريل|شنيور|مثقاب|\bdrills?\b/iu;

const useCases = {
  concrete: /باطون|خرسان|اسمنت|إسمنت|\b(?:concrete|masonry|cement)\b/iu,
  wood: /خشب|\b(?:wood|wooden|plywood)\b/iu,
  screws: /براغ[يى]|مسامير|\bscrews?\b/iu,
};

export function drillUse(question: string) {
  const entries = Object.entries(useCases);
  const matches = entries.filter(([, pattern]) => pattern.test(question));
  return matches.length === 1 ? matches[0][1] : undefined;
}

export function findCatalogCity(questions: string[]) {
  for (const question of [...questions].reverse()) {
    const clean = normalizeMahzamInput(question).toLowerCase();
    const city = DEMO_CITIES.find((name) => {
      const english = cityName("en", name).toLowerCase();
      const arabic = name.replace(/أ/g, "ا");
      return clean.replace(/أ/g, "ا").includes(arabic) || clean.includes(english);
    });
    if (city) return city;
  }
}

export function findDailyBudget(questions: string[]) {
  for (const question of [...questions].reverse()) {
    const text = normalizeMahzamInput(question);
    const amount = text.match(/(\d+(?:[.٫]\d{1,2})?)\s*(?:شي(?:ك|ق)ل|₪|ILS|NIS|shekels?)/iu)
      ?? text.match(/(?:₪|\b(?:ILS|NIS)\b)\s*(\d+(?:[.٫]\d{1,2})?)/iu)
      ?? text.match(/(?:لحد|بحدود|ميزانيتي|تحت|\b(?:under|up to|budget(?: of)?))\s*[:=]?\s*(\d+(?:[.٫]\d{1,2})?)/iu);
    if (!amount) continue;
    if (/إجمال|اجمال|المجموع|كامل|مع التوصيل|شامل|لمدة|\b(total|including|for \d+ days?)\b/iu.test(text)) return { total: true };
    const value = parseBudget(amount[1]);
    if (value !== undefined) return { daily: value };
  }
  return {};
}
