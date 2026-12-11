import type { CatalogFilters } from "./catalog-filters";

export type MahzamLanguage = "ar" | "en";

// Account prompts are also answered locally so the instructions work without a model call.
export const mahzamRoleHelp = {
  ar: {
    owner: { question: "كيف أعرض أداة؟", answer: "بعد تفعيل حسابك، افتح حسابي وأضف اسم الأداة وصفتها وسعرها. اضغط إرسال للمراجعة، وبيظهر الإعلان بعد موافقة الأدمن." },
    delivery: { question: "كيف أقبل رحلة؟", answer: "بعد تفعيل حسابك، افتح حسابي وشوف الطلبات المناسبة لمدينتك ومركبتك ومستحقك. عند قبول الرحلة بتظهر بيانات الاستلام والتسليم." },
    admin: { question: "كيف أراجع الطلبات؟", answer: "افتح حسابي لمراجعة طلبات التجار والموصلين والإعلانات. فعّل الحساب أو ارفضه، وللمركبة الكبيرة حدّد أجرة التوصيل قبل نشر الإعلان." },
  },
  en: {
    owner: { question: "How do I list a tool?", answer: "Once approved, open My Account and enter the tool, condition, and daily price. Submit it for admin review before publication." },
    delivery: { question: "How do I accept a delivery?", answer: "Once approved, open My Account to see jobs matching your city and vehicle and the amount you will earn. Accept a job to see the pickup and delivery details." },
    admin: { question: "How do I review requests?", answer: "Open My Account to review merchant, courier and listing requests. Set the delivery fee for large vehicles before approving those listings." },
  },
} as const;

export type MahzamTool = { id: string; name: string; city: string; dailyPriceAgorot: number; icon: string };
export type MahzamReply = { reply: string; toolIds: string[]; tools?: MahzamTool[]; catalog?: CatalogFilters };

export const MAHZAM_MAX_QUESTION_LENGTH = 320;
export const MAHZAM_MAX_QUESTIONS = 3;

export const MAHZAM_COPY = {
  ar: {
    greeting: "أهلًا، أنا محزم. احكيلي شو بدك تعمل، وبساعدك تلاقي العدة المناسبة حسب مدينتك وميزانيتك.",
    privacy: "لخصوصيتك، اكتب سؤالك من جديد بدون الاسم الكامل أو رقم الهوية أو الهاتف أو أي بيانات شخصية.",
    offTopic: "عذرًا، بقدر أساعدك بأسئلة معدات عدة محزم والتأجير والتوصيل فقط.",
    unavailable: "محزم غير متاح حاليًا. جرّب مرة ثانية بعد شوي.",
    busy: "في ضغط على محزم هسا. جرّب مرة ثانية بعد دقيقة.",
    noMatch: "ما لقيت أداة مناسبة ومتاحة ضمن هالطلب في كتالوج العرض. فيك توسّع الميزانية أو تختار مدينة ثانية؟",
    recommendations: "هاي خيارات مناسبة من كتالوج العرض. الأسعار الظاهرة لليوم والتوفّر تجريبي.",
    rental: "اختار الأداة وحدّد أول وآخر يوم. الإيجار باليوم، وكل تاريخ بتختاره محسوب. بعدها اختار الاستلام بنفسك أو التوصيل في النسخة التجريبية.",
    delivery: "في العرض، التوصيل والإرجاع بنفس المدينة بيكلف 30 شيكل للدراجة أو السيارة الصغيرة. المعدات الكبيرة إلها سعر نقل مختلف.",
    questions: ["كيف بتم التأجير؟", "هل في توصيل؟", "شو بناسب ميزانيتي؟"],
  },
  en: {
    greeting: "Hi, I’m Mahzam. Tell me about your job and I’ll help you find equipment for your city and budget.",
    privacy: "Please rephrase without your full name, ID number, phone number, or other personal details.",
    offTopic: "Sorry, I can only help with Eddat Mahzam equipment, rentals, and delivery.",
    unavailable: "Mahzam is temporarily unavailable. Please try again shortly.",
    busy: "Mahzam is busy right now. Please try again in a minute.",
    noMatch: "I couldn’t find an available match in the demo catalog. Could you try a different city or a higher budget?",
    recommendations: "Here are suitable options from the demo catalog. Prices are per day and availability is for demonstration.",
    rental: "Choose a tool and select your first and last rental days. Both dates are billable. Then choose pickup or delivery in the demo.",
    delivery: "In the demo, same-city delivery and return costs 30 ILS by motorcycle or small car. Large equipment has a different transport fee.",
    questions: ["How does renting work?", "Is delivery available?", "What fits my budget?"],
  },
} as const;

export function getMahzamLanguage(question: string, fallback: MahzamLanguage = "ar"): MahzamLanguage {
  const letters = question.match(/\p{L}/gu)?.join("") ?? "";
  if (/\p{Script=Arabic}/u.test(letters)) return "ar";
  return /\p{Script=Latin}/u.test(letters) ? "en" : fallback;
}

export function normalizeMahzamInput(value: string): string {
  return value.normalize("NFKC").replace(/\p{Cf}/gu, "").replace(/[٠-٩۰-۹]/g, (digit) =>
    String(digit.charCodeAt(0) % 16),
  );
}

export function containsPersonalDetails(value: string): boolean {
  const text = normalizeMahzamInput(value);
  return /\d(?:[\s()+.\-]*\d){6,}/u.test(text)
    || /\b[^\s@]+\s*@\s*[^\s@]+\.[^\s@]+/u.test(text)
    || /(?:رقم\s*(?:هويتي|الهوية|الجواز|الهاتف|الجوال|البطاقة)|(?:my|passport|national|phone|card)\s*(?:id|number|no\.))\s*(?:[:=]|هو|is)?\s*\+?\d/iu.test(text)
    || /(?:اسمي(?: الكامل)?(?: هو)?|عنواني(?: هو)?|\bmy (?:full name|name|address) is)\s+\p{L}/iu.test(text);
}
