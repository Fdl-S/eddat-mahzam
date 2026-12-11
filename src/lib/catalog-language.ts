import { cityName, type SiteLanguage } from "./site-language";

const demoCopy: Record<string, [string, string]> = {
  drill: ["Professional electric drill", "A drill for home installations and drilling into walls. Includes a case and basic bits."],
  "angle-grinder": ["9-inch angle grinder", "For medium-duty cutting and grinding. Supplied with a disc guard and side handle."],
  ladder: ["5-step aluminum ladder", "A lightweight, stable ladder for painting, installation, and home maintenance."],
  welder: ["Inverter welder", "A portable welder for light and medium jobs, with basic cables."],
  mixer: ["Small cement mixer", "For small construction and renovation projects. Requires a large vehicle for transport."],
  washer: ["Pressure washer", "For cleaning patios, cars, and exterior surfaces."],
  trimmer: ["Electric grass trimmer", "For maintaining gardens and small lawns."],
  saw: ["Circular saw", "For making straight cuts in wood panels for home projects."],
  "paint-kit": ["Room painting kit", "Rollers, a brush, an extension pole, and a tray for painting a room or small space."],
  "pipe-kit": ["Home plumbing tool kit", "Wrenches and basic tools for simple plumbing repairs."],
  "compact-drill": ["Compact cordless drill", "For screws, light shelves, and drilling into wood."],
  "rotary-hammer": ["Rotary hammer drill", "For drilling into concrete and cement walls."],
  "laser-level": ["Laser level", "For aligning shelves, tiles, and cabinets."],
  jigsaw: ["Woodworking jigsaw", "For cutting wood panels and curved shapes."],
  sander: ["Electric wood sander", "For smoothing furniture, doors, and other wood surfaces before painting."],
  "carpet-cleaner": ["Carpet and upholstery cleaner", "An extraction cleaner for upholstery and carpets."],
  "wet-dry-vacuum": ["Industrial wet/dry vacuum", "For picking up liquid and light dust in workshops and garages."],
  "tile-cutter": ["Manual tile cutter", "For making straight cuts in ceramic tile."],
  "hedge-trimmer": ["Electric hedge trimmer", "For trimming small hedges and shrubs."],
  "portable-projector": ["Portable projector", "For presentations and videos in small rooms."],
  "portable-speaker": ["Portable speaker with microphone", "For meetings and small events."],
  "drain-auger": ["Manual drain auger", "For clearing simple blockages in household sinks and drains."],
};

const areas: Record<string, string> = {
  "الماصيون": "Al-Masyoun", "المصيون": "Al-Masyoun", "وسط البلد": "City center",
  "الطيرة": "Al-Tireh", "رفيديا": "Rafidia", "عين سارة": "Ein Sarah", "شارع القدس": "Jerusalem Street",
  "الحي الشرقي": "Eastern District", "شويكة": "Shweikeh", "وسط المدينة": "City center",
  "المخفية": "Al-Makhfiya", "الدوحة": "Ad-Doha", "سطح مرحبا": "Sateh Marhaba",
};

export function toolCopy(language: SiteLanguage, tool: { id: string; name: string; description: string; city: string; area: string }) {
  const copy = language === "en" ? demoCopy[tool.id] : undefined;
  return {
    name: copy?.[0] ?? tool.name,
    description: copy?.[1] ?? tool.description,
    city: cityName(language, tool.city),
    area: copy ? areas[tool.area] ?? tool.area : tool.area,
  };
}
