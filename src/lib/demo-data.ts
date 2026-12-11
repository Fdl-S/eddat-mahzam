export type Category = { id: string; name: string; icon: string };

export type ToolListing = {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  dailyPriceAgorot: number;
  city: string;
  area: string;
  ownerName: string;
  ownerId: string;
  rating: number;
  reviews: number;
  available: boolean;
  vehicleRequirement: "motorcycle" | "small-car" | "large-vehicle";
  icon: string;
  tone: string;
  imageUrl?: string;
  featured?: boolean;
};

export type BookingDemo = {
  id: string;
  toolId: string;
  renterName: string;
  startDate: string;
  endDate: string;
  rentalDays: number;
  rentalAmountAgorot: number;
  deliveryFeeAgorot: number;
  rentalCommissionAgorot: number;
  deliveryCommissionAgorot: number;
  method: "pickup" | "delivery";
  state: "pending" | "accepted" | "completed";
  city: string;
  ownerId: string;
};

export type DeliveryRequest = {
  id: string;
  toolId?: string;
  toolName: string;
  city: string;
  area: string;
  requirement: ToolListing["vehicleRequirement"];
  feeAgorot: number;
  state: "open" | "accepted" | "declined";
  providerName?: string;
  providerId?: string;
};

export type SiteSettings = {
  nameAr: string;
  nameEn: string;
  tagline: string;
  description: string;
  heroTitle: string;
  heroText: string;
  contact: string;
  currency: string;
  motorcycleFeeAgorot: number;
  smallCarFeeAgorot: number;
  largeVehicleFeeAgorot: number;
};

export type DemoState = {
  catalogVersion?: 2;
  settings: SiteSettings;
  categories: Category[];
  tools: ToolListing[];
  bookings: BookingDemo[];
  deliveryRequests: DeliveryRequest[];
};

export const DEMO_OWNER_ID = "demo-owner";
// The local demo represents one person exploring both owner and provider roles.
export const DEMO_PROVIDER_ID = DEMO_OWNER_ID;
export const DEMO_STORAGE_KEY = "eddat-mahzam-hackathon-demo-v1";
export const DEMO_CITIES = ["رام الله", "البيرة", "نابلس", "الخليل", "بيت لحم", "جنين", "طولكرم", "أريحا"];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "construction", name: "أدوات البناء", icon: "▱" },
  { id: "drilling", name: "الحفر والتكسير", icon: "⌁" },
  { id: "electricity", name: "الكهرباء", icon: "ϟ" },
  { id: "plumbing", name: "السباكة والصيانة", icon: "⌇" },
  { id: "woodworking", name: "النجارة", icon: "⌑" },
  { id: "garden", name: "الحدائق", icon: "❋" },
  { id: "cleaning", name: "التنظيف", icon: "✳" },
  { id: "access", name: "السلالم ومعدات الوصول", icon: "⋔" },
  { id: "events", name: "التصوير والمناسبات", icon: "◉" },
  { id: "other", name: "أخرى", icon: "•••" },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  nameAr: "عدة محزم",
  nameEn: "EDDAT MAHZAM",
  tagline: "بدل ما تشتريها... استأجرها مع عدة محزم!",
  description: "كل الأدوات التي تحتاجها، من الأشخاص الأقرب إليك، بأسعار مناسبة وبخطوات بسيطة.",
  heroTitle: "الأداة التي تحتاجها، أقرب مما تتوقع",
  heroText: "استأجر أدوات ومعدات من أصحابها في بيت لحم ومدن قريبة، وحدد الأيام التي تحتاجها.",
  contact: "بيانات التواصل التجريبية — لم يتم ربط قناة تواصل بعد",
  currency: "₪",
  motorcycleFeeAgorot: 3000,
  smallCarFeeAgorot: 3000,
  largeVehicleFeeAgorot: 6000,
};

const demoOwner = DEMO_OWNER_ID;

// Fictional listings for the MVP, including different prices in the same city.
export const MVP_DEMO_TOOLS: ToolListing[] = [
  { id: "compact-drill", name: "مثقاب لاسلكي خفيف", categoryId: "drilling", description: "للبراغي وتركيب الرفوف الخفيفة والحفر في الخشب.", dailyPriceAgorot: 2800, city: "رام الله", area: "المصيون", ownerName: "ورشة العرض أ", ownerId: "mvp-owner-a", rating: 4.6, reviews: 5, available: true, vehicleRequirement: "motorcycle", icon: "🔩", tone: "mint", featured: true },
  { id: "rotary-hammer", name: "مثقاب مطرقي للخرسانة", categoryId: "drilling", description: "للثقوب في الباطون وجدران الإسمنت.", dailyPriceAgorot: 6500, city: "رام الله", area: "الطيرة", ownerName: "ورشة العرض ب", ownerId: "mvp-owner-b", rating: 4.9, reviews: 9, available: true, vehicleRequirement: "motorcycle", icon: "🔩", tone: "blue" },
  { id: "laser-level", name: "ميزان ليزر للتركيب", categoryId: "construction", description: "لمحاذاة الرفوف والبلاط والخزائن.", dailyPriceAgorot: 2200, city: "رام الله", area: "الطيرة", ownerName: "ورشة العرض ب", ownerId: "mvp-owner-b", rating: 4.8, reviews: 6, available: true, vehicleRequirement: "motorcycle", icon: "📐", tone: "orange" },
  { id: "jigsaw", name: "منشار أركت للخشب", categoryId: "woodworking", description: "لقص ألواح الخشب والأشكال المنحنية.", dailyPriceAgorot: 4200, city: "نابلس", area: "رفيديا", ownerName: "ورشة العرض ج", ownerId: "mvp-owner-c", rating: 4.8, reviews: 6, available: true, vehicleRequirement: "motorcycle", icon: "🪚", tone: "orange" },
  { id: "sander", name: "صنفرة كهربائية للخشب", categoryId: "woodworking", description: "لتنعيم الأثاث والأبواب والأسطح الخشبية قبل الدهان.", dailyPriceAgorot: 3800, city: "نابلس", area: "المخفية", ownerName: "ورشة العرض ج", ownerId: "mvp-owner-c", rating: 4.7, reviews: 4, available: true, vehicleRequirement: "motorcycle", icon: "🪵", tone: "sand" },
  { id: "carpet-cleaner", name: "ماكينة غسيل السجاد والكنب", categoryId: "cleaning", description: "لتنظيف المفروشات والسجاد بسحب الماء.", dailyPriceAgorot: 7500, city: "بيت لحم", area: "الدوحة", ownerName: "ورشة العرض د", ownerId: "mvp-owner-d", rating: 4.9, reviews: 8, available: true, vehicleRequirement: "small-car", icon: "🫧", tone: "blue" },
  { id: "wet-dry-vacuum", name: "مكنسة صناعية رطب وجاف", categoryId: "cleaning", description: "لشفط السوائل والغبار الخفيف من الورش والكراجات.", dailyPriceAgorot: 5000, city: "بيت لحم", area: "شارع القدس", ownerName: "ورشة العرض د", ownerId: "mvp-owner-d", rating: 4.6, reviews: 7, available: true, vehicleRequirement: "small-car", icon: "🫧", tone: "mint" },
  { id: "tile-cutter", name: "قصّاصة بلاط يدوية", categoryId: "construction", description: "لقص البلاط والسيراميك بخطوط مستقيمة.", dailyPriceAgorot: 4800, city: "الخليل", area: "عين سارة", ownerName: "ورشة العرض هـ", ownerId: "mvp-owner-e", rating: 4.7, reviews: 4, available: true, vehicleRequirement: "small-car", icon: "▱", tone: "sand" },
  { id: "hedge-trimmer", name: "مقص سياج كهربائي", categoryId: "garden", description: "لتشذيب الشجيرات والسياجات النباتية الصغيرة.", dailyPriceAgorot: 3600, city: "جنين", area: "الحي الشرقي", ownerName: "ورشة العرض و", ownerId: "mvp-owner-f", rating: 4.7, reviews: 3, available: true, vehicleRequirement: "motorcycle", icon: "🌿", tone: "mint" },
  { id: "portable-projector", name: "بروجكتور متنقّل", categoryId: "events", description: "لعروض العمل ومشاهدة الفيديو في القاعات الصغيرة.", dailyPriceAgorot: 8500, city: "البيرة", area: "وسط البلد", ownerName: "ورشة العرض ز", ownerId: "mvp-owner-g", rating: 4.8, reviews: 6, available: false, vehicleRequirement: "small-car", icon: "◉", tone: "lavender" },
  { id: "portable-speaker", name: "سماعة متنقّلة مع ميكروفون", categoryId: "events", description: "للاجتماعات والفعاليات الصغيرة.", dailyPriceAgorot: 6000, city: "البيرة", area: "سطح مرحبا", ownerName: "ورشة العرض ز", ownerId: "mvp-owner-g", rating: 4.7, reviews: 5, available: true, vehicleRequirement: "small-car", icon: "🎤", tone: "lavender" },
  { id: "drain-auger", name: "سلك تسليك مصارف يدوي", categoryId: "plumbing", description: "لانسدادات المغاسل والمصارف المنزلية البسيطة.", dailyPriceAgorot: 2400, city: "أريحا", area: "وسط المدينة", ownerName: "ورشة العرض ح", ownerId: "mvp-owner-h", rating: 4.6, reviews: 4, available: true, vehicleRequirement: "motorcycle", icon: "🔧", tone: "blue" },
];

export const DEFAULT_TOOLS: ToolListing[] = [
  { id: "drill", name: "مثقاب كهربائي احترافي", categoryId: "drilling", description: "مثقاب عملي لأعمال التركيب المنزلية والثقوب في الجدران. يشمل حقيبة ورؤوس أساسية.", dailyPriceAgorot: 4500, city: "رام الله", area: "الماصيون", ownerName: "أحمد خليل", ownerId: demoOwner, rating: 4.8, reviews: 12, available: true, vehicleRequirement: "motorcycle", icon: "🔩", tone: "sand", featured: true },
  { id: "angle-grinder", name: "صاروخ قص 9 إنش", categoryId: "drilling", description: "آلة قص وتجليخ للأعمال المتوسطة. تُسلّم مع واقي القرص ومقبض جانبي.", dailyPriceAgorot: 5500, city: "البيرة", area: "وسط البلد", ownerName: "سامر عودة", ownerId: "owner-2", rating: 4.7, reviews: 8, available: true, vehicleRequirement: "small-car", icon: "⚙️", tone: "blue", featured: true },
  { id: "ladder", name: "سلم ألمنيوم 5 درجات", categoryId: "access", description: "سلم خفيف وثابت مناسب للدهان والتركيب وأعمال الصيانة المنزلية.", dailyPriceAgorot: 3000, city: "رام الله", area: "الطيرة", ownerName: "أحمد خليل", ownerId: demoOwner, rating: 4.9, reviews: 6, available: true, vehicleRequirement: "small-car", icon: "🪜", tone: "mint" },
  { id: "welder", name: "ماكينة لحام انفرتر", categoryId: "electricity", description: "ماكينة لحام متنقلة للأعمال الخفيفة والمتوسطة، مع كابلات التوصيل الأساسية.", dailyPriceAgorot: 8000, city: "نابلس", area: "رفيديا", ownerName: "ليث المصري", ownerId: "owner-3", rating: 4.6, reviews: 5, available: true, vehicleRequirement: "small-car", icon: "⚡", tone: "orange" },
  { id: "mixer", name: "خلاطة إسمنت صغيرة", categoryId: "construction", description: "خلاطة عملية لمشاريع الترميم والبناء الصغيرة. تحتاج إلى مركبة كبيرة للنقل.", dailyPriceAgorot: 15000, city: "الخليل", area: "عين سارة", ownerName: "محمود الجعبري", ownerId: "owner-4", rating: 4.8, reviews: 9, available: true, vehicleRequirement: "large-vehicle", icon: "🏗️", tone: "sand", featured: true },
  { id: "washer", name: "ماكينة تنظيف ضغط عالٍ", categoryId: "cleaning", description: "غسالة ضغط مناسبة لتنظيف الساحات والسيارات والواجهات الخارجية.", dailyPriceAgorot: 9000, city: "بيت لحم", area: "شارع القدس", ownerName: "أحمد خليل", ownerId: demoOwner, rating: 4.5, reviews: 7, available: true, vehicleRequirement: "small-car", icon: "🫧", tone: "blue" },
  { id: "trimmer", name: "آلة قص أعشاب للحدائق", categoryId: "garden", description: "آلة قص أعشاب كهربائية لصيانة الحدائق والمساحات الخضراء الصغيرة.", dailyPriceAgorot: 6500, city: "جنين", area: "الحي الشرقي", ownerName: "فادي جرادات", ownerId: "owner-5", rating: 4.7, reviews: 4, available: true, vehicleRequirement: "small-car", icon: "🌿", tone: "mint" },
  { id: "saw", name: "منشار دائري للخشب", categoryId: "woodworking", description: "منشار دائري لقص ألواح الخشب بشكل مستقيم في المشاريع المنزلية.", dailyPriceAgorot: 7000, city: "طولكرم", area: "شويكة", ownerName: "أحمد خليل", ownerId: demoOwner, rating: 4.6, reviews: 3, available: true, vehicleRequirement: "motorcycle", icon: "🪚", tone: "orange" },
  { id: "paint-kit", name: "طقم دهان غرفة", categoryId: "other", description: "بكرات وفرشاة وعمود تمديد وصينية دهان لتجديد غرفة أو مساحة صغيرة.", dailyPriceAgorot: 2500, city: "رام الله", area: "الماصيون", ownerName: "أحمد خليل", ownerId: demoOwner, rating: 4.9, reviews: 10, available: true, vehicleRequirement: "motorcycle", icon: "🖌️", tone: "lavender" },
  { id: "pipe-kit", name: "عدة صيانة سباكة منزلية", categoryId: "plumbing", description: "مفاتيح وأدوات أساسية لإصلاحات السباكة البسيطة في المنزل.", dailyPriceAgorot: 3500, city: "أريحا", area: "وسط المدينة", ownerName: "رائد عريقات", ownerId: "owner-6", rating: 4.7, reviews: 2, available: true, vehicleRequirement: "motorcycle", icon: "🔧", tone: "blue" },
  ...MVP_DEMO_TOOLS,
];

export function createDefaultDemoState(): DemoState {
  return {
    catalogVersion: 2,
    settings: { ...DEFAULT_SETTINGS },
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    tools: DEFAULT_TOOLS.map((tool) => ({ ...tool })),
    bookings: [],
    deliveryRequests: [
      { id: "delivery-demo-1", toolId: "mixer", toolName: "خلاطة إسمنت صغيرة", city: "الخليل", area: "من عين سارة إلى حلحول", requirement: "large-vehicle", feeAgorot: DEFAULT_SETTINGS.largeVehicleFeeAgorot, state: "open" },
      { id: "delivery-demo-2", toolId: "ladder", toolName: "سلم ألمنيوم 5 درجات", city: "رام الله", area: "داخل المدينة", requirement: "small-car", feeAgorot: DEFAULT_SETTINGS.smallCarFeeAgorot, state: "open" },
    ],
  };
}

export function rentalDays(start: string, end: string): number {
  if (!start || !end) return 0;
  const startTime = Date.parse(`${start}T00:00:00Z`);
  const endTime = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime < startTime) return 0;
  return Math.floor((endTime - startTime) / 86_400_000) + 1;
}

export function roundCommission(amountAgorot: number): number {
  return Math.floor((amountAgorot + 5) / 10);
}

export function formatIls(agorot: number, currency = "₪"): string {
  const ils = (agorot / 100).toLocaleString("ar-PS", { maximumFractionDigits: 2 });
  return `${ils} ${currency}`;
}

export function getDeliveryFee(state: Pick<DemoState, "settings">, vehicle: ToolListing["vehicleRequirement"]): number {
  if (vehicle === "motorcycle") return state.settings.motorcycleFeeAgorot;
  if (vehicle === "small-car") return state.settings.smallCarFeeAgorot;
  return state.settings.largeVehicleFeeAgorot;
}
