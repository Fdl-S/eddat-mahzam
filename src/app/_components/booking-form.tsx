"use client";

import { useState } from "react";
import { reserveListing } from "@/app/actions/market";
import { formatIls } from "@/lib/demo-data";
import { rentalRange, type RentalRange } from "@/lib/catalog-filters";
import { cityName, translate } from "@/lib/site-language";
import { useSitePreferences } from "./site-preferences";

type BookingFormProps = {
  id: string;
  price: number;
  deliveryFee: number;
  city: string;
  today: string;
  initialRange?: RentalRange;
};

export function BookingForm({ id, price, deliveryFee, city, today, initialRange }: BookingFormProps) {
  const { language } = useSitePreferences();
  const t = (ar: string, en: string) => translate(language, ar, en);
  const destination = cityName(language, city);
  const [method, setMethod] = useState("pickup");
  const [start, setStart] = useState(initialRange?.start ?? "");
  const [end, setEnd] = useState(initialRange?.end ?? "");
  const range = rentalRange(start, end, today);
  const delivery = method === "delivery";
  const fee = delivery ? deliveryFee : 0;

  return <form action={reserveListing} className="market-form">
    <input type="hidden" name="id" value={id} />
    <div className="market-fields"><label>{t("أول يوم", "First day")}<input name="start" type="date" value={start} min={today} required onChange={(event) => setStart(event.target.value)} /></label><label>{t("آخر يوم", "Last day")}<input name="end" type="date" value={end} min={start || today} required onChange={(event) => setEnd(event.target.value)} /></label></div>
    <label>{t("طريقة الاستلام", "Pickup or delivery")}<select name="method" value={method} onChange={(event) => setMethod(event.target.value)}><option value="pickup">{t("استلام شخصي", "Pick up in person")}</option><option value="delivery">{t("توصيل وإرجاع داخل", "Delivery and return in")} {destination}</option></select></label>
    {delivery && <><p>{t("للتجربة استخدم عنوانًا ورقم هاتف وهميين.", "Use a sample address and phone number for this demo.")}</p><label>{t("الحي", "Neighborhood")}<input name="area" maxLength={80} required /></label><label>{t("عنوان التسليم التجريبي", "Sample delivery address")}<input name="address" maxLength={180} required /></label><label>{t("رقم التواصل التجريبي", "Sample phone number")}<input name="phone" autoComplete="off" type="tel" maxLength={20} required /></label></>}
    {range && <div className="market-quote" role="status">
      <dl>
        <div><dt>{t("الإيجار", "Rental")} ({range.days} {t("يوم", range.days === 1 ? "day" : "days")} × {formatIls(price)})</dt><dd>{formatIls(range.days * price)}</dd></div>
        <div><dt>{delivery ? t("التوصيل والإرجاع", "Delivery and return") : t("الاستلام الشخصي", "In-person pickup")}</dt><dd>{formatIls(fee)}</dd></div>
        <div className="market-quote-total"><dt>{t("إجمالي التجربة", "Demo total")}</dt><dd>{formatIls(range.days * price + fee)}</dd></div>
      </dl>
      <small>{t("الإرجاع حتى ٨ مساءً في آخر يوم", "Return by 8 p.m. on the last day")}</small>
    </div>}
    <button className="market-button" type="submit">{t("اطلب الحجز", "Request booking")}</button>
  </form>;
}
