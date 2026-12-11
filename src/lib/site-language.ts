export type SiteLanguage = "ar" | "en";
export type SiteTheme = "light" | "dark";
export type SitePreferences = { language: SiteLanguage; theme: SiteTheme };

export const SITE_LANGUAGE_COOKIE = "mahzam_language";
export const SITE_THEME_COOKIE = "mahzam_theme";

export function translate(language: SiteLanguage, arabic: string, english: string) {
  return language === "en" ? english : arabic;
}

export function direction(language: SiteLanguage) {
  return language === "ar" ? "rtl" : "ltr";
}

const roles = {
  renter: ["زبون", "Customer"],
  owner: ["تاجر", "Merchant"],
  delivery: ["موصل", "Courier"],
  admin: ["أدمن", "Admin"],
} as const;

export function roleName(language: SiteLanguage, role: keyof typeof roles) {
  return roles[role][language === "ar" ? 0 : 1];
}

const cities: Record<string, string> = {
  "رام الله": "Ramallah", "البيرة": "Al-Bireh", "نابلس": "Nablus", "الخليل": "Hebron",
  "بيت لحم": "Bethlehem", "جنين": "Jenin", "طولكرم": "Tulkarm", "أريحا": "Jericho",
};

export function cityName(language: SiteLanguage, city: string) {
  return language === "en" ? cities[city] ?? city : city;
}

const categories: Record<string, string> = {
  construction: "Construction", drilling: "Drilling & Demolition", electricity: "Electrical",
  plumbing: "Plumbing & Maintenance", woodworking: "Woodworking", garden: "Garden",
  cleaning: "Cleaning", access: "Ladders & Access", events: "Photography & Events", other: "Other",
};

export function categoryName(language: SiteLanguage, category: { id: string; name: string }) {
  return language === "en" ? categories[category.id] ?? category.name : category.name;
}

const vehicles = {
  motorcycle: ["دراجة نارية", "Motorcycle"],
  "small-car": ["سيارة صغيرة", "Small car"],
  "large-vehicle": ["مركبة كبيرة", "Large vehicle"],
} as const;

export const vehicleKinds = Object.keys(vehicles) as Array<keyof typeof vehicles>;

export function vehicleName(language: SiteLanguage, vehicle: keyof typeof vehicles) {
  return vehicles[vehicle][language === "ar" ? 0 : 1];
}
