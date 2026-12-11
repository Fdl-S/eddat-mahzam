"use client";
import { useState } from "react";
import { DEMO_CITIES } from "@/lib/demo-data";
import { cityName, roleName, translate, vehicleKinds, vehicleName } from "@/lib/site-language";
import { useSitePreferences } from "./site-preferences";

export function RegistrationFields({ initial }: { initial?: string }) {
  const [role, setRole] = useState(initial === "owner" || initial === "delivery" ? initial : "renter");
  const { language } = useSitePreferences();
  const t = (ar: string, en: string) => translate(language, ar, en);
  return <><label>{t("نوع الحساب", "Account type")}<select name="role" value={role} onChange={(event) => setRole(event.target.value)}>{(["renter", "owner", "delivery"] as const).map((id) => <option value={id} key={id}>{roleName(language, id)}</option>)}</select></label>
    <label>{t("المدينة", "City")}<select name="city" defaultValue="بيت لحم">{DEMO_CITIES.map((city) => <option value={city} key={city}>{cityName(language, city)}</option>)}</select></label>
    {role === "delivery" && <label>{t("المركبة", "Vehicle")}<select name="vehicle" required defaultValue=""><option value="" disabled>{t("اختر المركبة", "Choose a vehicle")}</option>{vehicleKinds.map((vehicle) => <option value={vehicle} key={vehicle}>{vehicleName(language, vehicle)}</option>)}</select></label>}
    {role !== "renter" && <p>{t("يظهر حسابك قيد المراجعة لحين موافقة الأدمن.", "Your account will be pending until an admin approves it.")}</p>}
  </>;
}
