import type { Booking } from "@/lib/local-market";
import { translate, type SiteLanguage } from "@/lib/site-language";

type Viewer = "renter" | "owner" | "delivery";

export function BookingProgress({ booking, viewer, language }: { booking: Booking; viewer: Viewer; language: SiteLanguage }) {
  const t = (ar: string, en: string) => translate(language, ar, en);
  const requested = t("تم إرسال الطلب", "Request sent");
  const delivery = booking.method === "delivery";
  const stopped = booking.status === "rejected" || booking.status === "cancelled";
  const finalStatus = booking.status === "rejected" ? t("رفض التاجر الطلب", "Merchant declined") : t("أُلغي الطلب", "Request cancelled");
  const confirmed = t("تأكّد الحجز", "Booking confirmed");
  const returned = t("تم الإرجاع", "Returned");
  const steps = stopped ? [requested, finalStatus] : delivery
    ? [requested, confirmed, t("تم تعيين موصل", "Courier assigned"), t("تم التسليم", "Delivered"), returned]
    : [requested, confirmed, returned];

  const deliveryStep = { open: 1, assigned: 2, delivered: 3, returned: 4 };
  const current = stopped ? 1 : booking.status === "waiting" ? 0
    : booking.status === "completed" ? steps.length - 1 : booking.deliveryState ? deliveryStep[booking.deliveryState] : 1;

  let next: string | undefined;
  if (booking.status === "waiting") {
    next = viewer === "owner" ? t("راجع الطلب واقبله أو ارفضه.", "Review and accept or decline the request.")
      : t("بانتظار التاجر يراجع الطلب.", "Waiting for the merchant to review the request.");
  } else if (booking.status === "confirmed") {
    if (!delivery) {
      next = viewer === "owner" ? t("أكد إرجاع الأداة بعد استلامها من الزبون.", "Confirm the return after getting the tool back from the customer.")
        : t("استلم الأداة بنفسك ورجّعها بآخر يوم من الحجز.", "Pick up the tool in person and return it on the last day of the booking.");
    } else if (booking.deliveryState === "assigned") {
      next = viewer === "delivery" ? t("سلّم الأداة وأكّد التسليم.", "Deliver the tool and confirm delivery.")
        : viewer === "owner" ? t("جهّز الأداة ليستلمها الموصل.", "Have the tool ready for the courier to pick up.")
        : t("الموصل رح يسلّم الأداة.", "The courier will deliver the tool.");
    } else if (booking.deliveryState === "delivered") {
      next = viewer === "delivery" ? t("رجّع الأداة وأكّد الإرجاع.", "Return the tool and confirm the return.")
        : viewer === "owner" ? t("بانتظار الموصل يرجّع الأداة.", "Waiting for the courier to return the tool.")
        : t("جهّز الأداة للموصل بآخر يوم من الحجز.", "Have the tool ready for the courier on the last day of the booking.");
    } else {
      next = viewer === "delivery" ? t("راجع تفاصيل الرحلة واقبلها إذا بتناسبك.", "Review the trip and accept it if it works for you.")
        : t("بانتظار موصل يقبل الرحلة.", "Waiting for a courier to accept the trip.");
    }
  }

  return <div className="booking-progress">
    <ol aria-label={t("مراحل الطلب", "Booking progress")}>
      {steps.map((step, index) => <li key={step} aria-current={index === current ? "step" : undefined}
        data-state={index < current ? "done" : index > current ? "pending" : stopped ? "stopped" : "current"}>{step}</li>)}
    </ol>
    {next && <p><strong>{t("الخطوة الجاية", "Next step")}</strong> {next}</p>}
  </div>;
}
