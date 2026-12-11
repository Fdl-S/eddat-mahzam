import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction, saveRecoveryAnswerAction } from "@/app/actions/auth";
import { cancelBookingAction, courierBookingAction, moderateAccount, moderateListing, ownerBookingAction, submitListing } from "@/app/actions/market";
import { DEFAULT_CATEGORIES, formatIls } from "@/lib/demo-data";
import { adminQueue, courierDashboard, hasRecoveryAnswer, ownerBookings, ownerTools, renterBookings, type Actor, type Booking } from "@/lib/local-market";
import { categoryName, cityName, roleName, translate, vehicleKinds, vehicleName, type SiteLanguage } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { currentActor } from "@/lib/local-session";
import { MarketFrame, SUPPORT_EMAIL } from "@/app/_components/market-frame";
import { RecoveryAnswerField } from "@/app/_components/recovery-answer-field";
import { BookingProgress } from "@/app/_components/booking-progress";

const listingName = {
  pending: ["قيد المراجعة", "Pending review"],
  approved: ["منشور", "Published"],
  rejected: ["مرفوض", "Declined"],
} as const;

function TaskButton({ value, children, quiet = false }: { value: string; children: string; quiet?: boolean }) {
  return <button className={`market-button${quiet ? " market-secondary" : ""}`} name="decision" value={value} type="submit">{children}</button>;
}

function BookingSummary({ booking, language, viewer }: { booking: Booking; language: SiteLanguage; viewer: "renter" | "owner" | "delivery" }) {
  const method = booking.method === "delivery" ? translate(language, "توصيل وإرجاع", "Delivery and return")
    : translate(language, "استلام شخصي", "In-person pickup");
  return <><h3 dir="auto">{booking.toolName}</h3><p><bdi>{booking.startDate} – {booking.endDate}</bdi> · {cityName(language, booking.city)} · {method}</p>
    <BookingProgress booking={booking} language={language} viewer={viewer} />
  </>;
}

function Customer({ user, language }: { user: Actor; language: SiteLanguage }) {
  const t = (ar: string, en: string) => translate(language, ar, en);
  const bookings = renterBookings(user.id);
  return <section className="market-panel"><h2>{t("حجوزاتي", "My bookings")}</h2>{!bookings.length && <p>{t("ما عندك حجوزات لسه.", "You have no bookings yet.")} <Link href="/explore">{t("تصفّح الأدوات", "Browse tools")}</Link></p>}
    <div className="market-records">{bookings.map((booking) => <article className="market-record" key={booking.id}><BookingSummary booking={booking} language={language} viewer="renter" /><p>{t("إيجار", "Rental")} {formatIls(booking.rental)} · {t("توصيل", "Delivery")} {formatIls(booking.fee)} · {t("الإجمالي", "Total")} <strong>{formatIls(booking.rental + booking.fee)}</strong></p>
      {booking.status === "waiting" && <form action={cancelBookingAction}><input type="hidden" name="id" value={booking.id} /><button type="submit" className="market-button market-secondary">{t("إلغاء الطلب", "Cancel request")}</button></form>}
    </article>)}</div>
  </section>;
}

function Merchant({ user, language }: { user: Actor; language: SiteLanguage }) {
  const t = (ar: string, en: string) => translate(language, ar, en);
  const listings = ownerTools(user.id);
  const bookings = ownerBookings(user.id);
  return <>
    <section className="market-panel"><h2>{t("اعرض أداة", "List a tool")}</h2><p>{t("تظهر الأداة في الكتالوج بعد اعتمادها من الأدمن.", "Your tool appears in the catalog after an admin approves it.")}</p>
      <form action={submitListing} className="market-form"><div className="market-fields">
        <label>{t("اسم الأداة", "Tool name")}<input name="name" maxLength={90} required /></label><label>{t("السعر اليومي بالشيكل", "Daily price in ILS")}<input name="price" type="number" min="0.01" max="999999" step="0.01" required /></label>
        <label>{t("التصنيف", "Category")}<select name="category">{DEFAULT_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{categoryName(language, category)}</option>)}</select></label><label>{t("أصغر مركبة مناسبة", "Smallest suitable vehicle")}<select name="vehicle">{vehicleKinds.map((id) => <option key={id} value={id}>{vehicleName(language, id)}</option>)}</select></label>
        <label>{t("الحي الظاهر في الإعلان", "Neighborhood shown on listing")}<input name="area" maxLength={80} required /></label><label>{t("عنوان الاستلام التجريبي للموصل", "Sample pickup address for courier")}<input name="pickupDetails" maxLength={180} required /></label>
      </div><label>{t("الوصف وحالة الأداة", "Description and condition")}<textarea name="description" minLength={6} maxLength={800} required /></label><label>{t("رابط صورة HTTPS تملك حق استخدامها (اختياري)", "HTTPS link to a photo you have permission to use (optional)")}<input name="image" type="url" maxLength={600} /></label><button type="submit" className="market-button">{t("إرسال للمراجعة", "Submit for review")}</button></form>
    </section>
    <section className="market-panel"><h2>{t("أدواتي", "My tools")}</h2>{!listings.length && <p>{t("ما عندك إعلانات لسه.", "You have no listings yet.")}</p>}<div className="market-records">{listings.map((tool) => <article className="market-record" key={tool.id}><h3 dir="auto">{tool.name}</h3><p>{listingName[tool.status][language === "ar" ? 0 : 1]} · {formatIls(tool.dailyPriceAgorot)} {t("/ اليوم", "/ day")}</p>{tool.status === "approved" && <Link href={`/tools/${tool.id}`}>{t("عرض الأداة", "View tool")}</Link>}</article>)}</div></section>
    <section className="market-panel"><h2>{t("طلبات التأجير", "Rental requests")}</h2>{!bookings.length && <p>{t("ما في طلبات حاليًا.", "There are no requests yet.")}</p>}<div className="market-records">{bookings.map((booking) => <article className="market-record" key={booking.id}><BookingSummary booking={booking} language={language} viewer="owner" />
      {booking.status === "waiting" && <form className="market-actions" action={ownerBookingAction}><input type="hidden" name="id" value={booking.id} /><TaskButton value="accept">{t("قبول الحجز", "Accept booking")}</TaskButton><TaskButton value="reject" quiet>{t("رفض", "Decline")}</TaskButton></form>}
      {booking.status === "confirmed" && booking.method === "pickup" && <form action={ownerBookingAction}><input type="hidden" name="id" value={booking.id} /><TaskButton value="pickup-completed">{t("تأكيد إرجاع الأداة", "Confirm tool return")}</TaskButton></form>}
    </article>)}</div></section>
  </>;
}

function Courier({ user, language }: { user: Actor; language: SiteLanguage }) {
  const t = (ar: string, en: string) => translate(language, ar, en);
  const { open, assigned } = courierDashboard(user);
  return <><section className="market-panel"><h2>{t("طلبات التوصيل المتاحة", "Available delivery requests")}</h2><p>{cityName(language, user.city)} · {user.vehicle && vehicleName(language, user.vehicle)}</p>{!open.length && <p>{t("ما في طلبات مناسبة لمركبتك ومدينتك حاليًا.", "There are no requests for your vehicle and city right now.")}</p>}
    <div className="market-records">{open.map((booking) => <article className="market-record" key={booking.id}><BookingSummary booking={booking} language={language} viewer="delivery" /><p>{t("من", "From")} {booking.pickupArea} {t("إلى", "to")} {booking.destinationArea} · {vehicleName(language, booking.vehicle)}</p><p>{t("أجرة التوصيل والإرجاع", "Delivery and return fee")} {formatIls(booking.fee)} · <strong>{t("مستحقك بعد العمولة", "Your earnings after commission")} {formatIls(booking.courierNet)}</strong></p><form action={courierBookingAction}><input type="hidden" name="id" value={booking.id} /><TaskButton value="claim">{t("قبول الرحلة", "Accept trip")}</TaskButton></form></article>)}</div>
  </section><section className="market-panel"><h2>{t("رحلاتي", "My trips")}</h2>{!assigned.length && <p>{t("ما قبلت أي رحلة لسه.", "You haven’t accepted a trip yet.")}</p>}<div className="market-records">{assigned.map((booking) => <article className="market-record" key={booking.id}><BookingSummary booking={booking} language={language} viewer="delivery" /><p><strong>{t("مستحقك", "Your earnings")} {formatIls(booking.courierNet)}</strong></p>
    {booking.customerName && <dl className="market-trip-details"><div><dt>{t("الزبون", "Customer")}</dt><dd>{booking.customerName}</dd></div><div><dt>{t("استلام الأداة", "Tool pickup")}</dt><dd>{booking.pickupDetails}</dd></div><div><dt>{t("عنوان التسليم", "Delivery address")}</dt><dd>{booking.address}</dd></div><div><dt>{t("رقم التواصل", "Contact number")}</dt><dd dir="ltr">{booking.phone}</dd></div></dl>}
    {booking.deliveryState !== "returned" && <form action={courierBookingAction}><input type="hidden" name="id" value={booking.id} />{booking.deliveryState === "assigned" ? <TaskButton value="delivered">{t("تأكيد التسليم", "Confirm delivery")}</TaskButton> : <TaskButton value="returned">{t("تأكيد إرجاع الأداة", "Confirm tool return")}</TaskButton>}</form>}
  </article>)}</div></section></>;
}

function Admin({ language }: { language: SiteLanguage }) {
  const t = (ar: string, en: string) => translate(language, ar, en);
  const { accounts, listings } = adminQueue();
  return <><section className="market-panel"><h2>{t("طلبات تفعيل الحسابات", "Account approval requests")}</h2>{!accounts.length && <p>{t("ما في حسابات قيد المراجعة.", "There are no accounts pending review.")}</p>}<div className="market-records">{accounts.map((user) => <article className="market-record" key={user.id}><h3>{user.name} · {roleName(language, user.role)}</h3><p>{cityName(language, user.city)}{user.vehicle && ` · ${vehicleName(language, user.vehicle)}`}</p><p dir="ltr">{user.email}</p><form className="market-actions" action={moderateAccount}><input type="hidden" name="id" value={user.id} /><TaskButton value="approve">{t("تفعيل الحساب", "Approve account")}</TaskButton><TaskButton value="reject" quiet>{t("رفض", "Decline")}</TaskButton></form></article>)}</div></section>
    <section className="market-panel"><h2>{t("مراجعة إعلانات الأدوات", "Listing approvals")}</h2>{!listings.length && <p>{t("ما في إعلانات بانتظار الموافقة.", "There are no listings awaiting approval.")}</p>}<div className="market-records">{listings.map((tool) => <article className="market-record" key={tool.id}><h3>{tool.name}</h3><p>{tool.ownerName} · {cityName(language, tool.city)} · {tool.area} · {formatIls(tool.dailyPriceAgorot)} {t("/ اليوم", "/ day")}</p><p>{tool.description}</p><form className="market-form" action={moderateListing}><input type="hidden" name="id" value={tool.id} />{tool.vehicleRequirement === "large-vehicle" && <label>{t("أجرة المركبة الكبيرة بالشيكل", "Large-vehicle fee in ILS")}<input name="fee" type="number" min="0.01" step="0.01" /></label>}<div className="market-actions"><TaskButton value="approve">{t("نشر الأداة", "Publish tool")}</TaskButton><TaskButton value="reject" quiet>{t("رفض", "Decline")}</TaskButton></div></form></article>)}</div></section>
  </>;
}

const securityMessages: Record<string, readonly [string, string]> = {
  saved: ["تم حفظ جواب الأمان.", "Your security answer was saved."],
  incorrect: ["كلمة السر الحالية غلط.", "The current password is incorrect."],
  invalid: ["راجع الجواب. يحتاج ٨ أحرف أو أكثر ويكون مختلف عن كلمة السر.", "Choose an answer of at least 8 characters that differs from your password."],
  wait: ["وصلت للحد المؤقت للمحاولات. جرّب بعد ربع ساعة.", "Too many attempts. Try again in 15 minutes."],
} as const;

function AccountSecurity({ userId, message, language }: { userId: string; message?: string; language: SiteLanguage }) {
  const t = (ar: string, en: string) => translate(language, ar, en);
  const configured = hasRecoveryAnswer(userId);
  const notice = message && Object.hasOwn(securityMessages, message) ? t(...securityMessages[message]) : undefined;
  return <details id="security" className="market-panel market-security" open={Boolean(notice)}>
    <summary>{configured ? t("تغيير جواب الأمان", "Change security answer") : t("إعداد استرجاع كلمة السر", "Set up password recovery")}</summary>
    {notice && <p className="market-alert" role="status">{notice}</p>}
    <form action={saveRecoveryAnswerAction} className="market-form">
      <label>{t("كلمة السر الحالية", "Current password")}<input name="password" type="password" autoComplete="current-password" minLength={8} maxLength={128} required /></label>
      <RecoveryAnswerField setup language={language} />
      <button className="market-button" type="submit">{t("احفظ جواب الأمان", "Save security answer")}</button>
    </form>
  </details>;
}

type Props = { searchParams: Promise<{ result?: string; security?: string }> };
async function Account({ searchParams }: Props) {
  const [user, { result, security }, { language }] = await Promise.all([currentActor(), searchParams, getSitePreferences()]);
  const t = (ar: string, en: string) => translate(language, ar, en);
  if (!user) redirect("/auth/login");
  return <div className="market-container market-account"><div className="market-section-head"><div><h1>{t("حسابي", "My account")}</h1><p>{user.name} · {roleName(language, user.role)}</p></div><form action={logoutAction}><button className="market-button market-secondary" type="submit">{t("تسجيل الخروج", "Sign out")}</button></form></div>
    {result && <p className="market-alert" role="status">{result === "saved" ? t("تم حفظ العملية.", "Changes saved.") : t("تعذّر تنفيذ العملية. راجع البيانات أو حالة الطلب.", "We couldn’t complete the action. Check the details or request status.")}</p>}
    {user.status !== "active" ? <section className="market-panel"><h2>{user.status === "pending" ? t("حسابك قيد مراجعة الأدمن", "Your account is pending admin review") : t("الطلب مرفوض", "Your application was declined")}</h2><p>{t("للاستفسار عن حالة الطلب،", "For updates on your request,")} <a href={`mailto:${SUPPORT_EMAIL}`}>{t("تواصل معنا بالبريد", "email us")}</a>.</p></section> : user.role === "admin" ? <Admin language={language} /> : user.role === "owner" ? <Merchant user={user} language={language} /> : user.role === "delivery" ? <Courier user={user} language={language} /> : <Customer user={user} language={language} />}
    <AccountSecurity userId={user.id} message={security} language={language} />
  </div>;
}

export default function AccountPage(props: Props) {
  return <MarketFrame><main><Suspense fallback={null}><Account {...props} /></Suspense></main></MarketFrame>;
}
