import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatIls } from "@/lib/demo-data";
import { toolCopy } from "@/lib/catalog-language";
import { marketToday, rentalRange } from "@/lib/catalog-filters";
import { translate } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { hasBookingOverlap, publicTool } from "@/lib/local-market";
import { currentActor } from "@/lib/local-session";
import { BookingForm } from "@/app/_components/booking-form";
import { ToolMedia } from "@/app/_components/market-catalog";
import { MarketFrame } from "@/app/_components/market-frame";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; start?: string; end?: string }> };

async function Content({ params, searchParams }: Props) {
  const [{ id }, { error, start, end }, actor, { language }] = await Promise.all([params, searchParams, currentActor(), getSitePreferences()]);
  const t = (ar: string, en: string) => translate(language, ar, en);
  const tool = publicTool(id);
  if (!tool) notFound();
  const copy = toolCopy(language, tool);
  const today = marketToday();
  const range = typeof start === "string" && typeof end === "string" ? rentalRange(start, end, today) : undefined;
  const overlap = Boolean(range && hasBookingOverlap(id, range));
  return <div className="market-container market-tool-detail"><div><Link className="market-back" href="/explore">{t("رجوع للكتالوج", "Back to catalog")}</Link><ToolMedia tool={tool} large /><p><bdi>{copy.city}</bdi> · <bdi>{copy.area}</bdi></p></div><section className="market-panel"><h1 dir="auto">{copy.name}</h1><p dir="auto">{copy.description}</p><strong>{formatIls(tool.dailyPriceAgorot)} {t("/ اليوم", "/ day")}</strong>
    {(error || overlap) && <p className="market-alert" role="alert">{overlap || error === "unavailable" ? t("تعذّر حجز الأداة بهالفترة. اختار تواريخ ثانية أو تابع طلبك من حسابي.", "This tool could not be booked for those dates. Try different dates or check My account.") : t("راجع التواريخ وبيانات التوصيل.", "Check the dates and delivery details.")}</p>}
    {range && !overlap && tool.available && actor?.role !== "renter" && <p className="market-range-price">{t("إيجار الفترة", "Rental for these dates")} <strong>{formatIls(tool.dailyPriceAgorot * range.days)}</strong> · {t("التوصيل والإرجاع", "Delivery and return")} {formatIls(tool.deliveryFee)}</p>}
    {!tool.available ? <p>{t("الأداة غير متاحة حاليًا.", "This tool is currently unavailable.")}</p> : actor?.role === "renter" ? <BookingForm key={`${range?.start}-${range?.end}`} id={tool.id} price={tool.dailyPriceAgorot} deliveryFee={tool.deliveryFee} city={tool.city} today={today} initialRange={range} /> : !actor ? <Link className="market-button" href="/auth/login" prefetch={false}>{t("سجّل الدخول للحجز", "Sign in to book")}</Link> : <p>{t("الحجز متاح من حساب زبون.", "You need a customer account to book.")}</p>}
  </section></div>;
}

export default function ToolPage(props: Props) {
  return <MarketFrame><main><Suspense fallback={null}><Content {...props} /></Suspense></main></MarketFrame>;
}
