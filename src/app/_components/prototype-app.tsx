"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  DEMO_CITIES as cities,
  DEMO_OWNER_ID,
  DEMO_PROVIDER_ID,
  type Category,
  type DeliveryRequest,
  type ToolListing,
  formatIls,
  getDeliveryFee,
  rentalDays,
  roundCommission,
} from "@/lib/demo-data";
import { upsertCategory, upsertTool, useDemoStore } from "./demo-store";
import { MahzamView } from "./mahzam-view";
import { MahzamLauncher } from "./mahzam-launcher";
import { BrandMark } from "./brand-mark";
import { DEMO_TOOL_PHOTOS } from "@/lib/demo-tool-photos";

type View = "home" | "explore" | "detail" | "mahzam" | "owner" | "delivery" | "admin";

const vehicleLabels: Record<ToolListing["vehicleRequirement"], string> = { motorcycle: "دراجة نارية", "small-car": "سيارة صغيرة", "large-vehicle": "مركبة كبيرة" };

export function PrototypeApp({ view, toolId }: { view: View; toolId?: string }) {
  const { data, hydrated } = useDemoStore();
  const tool = data.tools.find((item) => item.id === toolId);

  return (
    <div className="app-frame" dir="rtl">
      <Header />
      {!hydrated ? <main className="loading-state" aria-live="polite">جارٍ تجهيز النسخة التجريبية المحلية…</main> : (
        <main className="page-main">
          {view === "home" ? <HomeView /> : null}
          {view === "explore" ? <ExploreView /> : null}
          {view === "detail" ? (tool ? <ToolDetail tool={tool} /> : <NotFound />) : null}
          {view === "mahzam" ? <MahzamView /> : null}
          {view === "owner" ? <OwnerView /> : null}
          {view === "delivery" ? <DeliveryView /> : null}
          {view === "admin" ? <AdminView /> : null}
        </main>
      )}
      <Footer />
      {view !== "mahzam" && <MahzamLauncher />}
      <div className="demo-ribbon" role="note"><span className="status-dot" /> نسخة تجريبية محلية · لا يوجد تسجيل دخول أو دفع حقيقي</div>
    </div>
  );
}

function Header() {
  const { data } = useDemoStore();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label={`${data.settings.nameAr}، الرئيسية`}>
          <BrandMark /><span className="brand-copy"><strong>{data.settings.nameAr}</strong><small>{data.settings.nameEn}</small></span>
        </Link>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label="فتح قائمة التنقل" onClick={() => setMenuOpen((open) => !open)}>☰</button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="التنقل الرئيسي">
          <NavItem href="/">الرئيسية</NavItem><NavItem href="/explore">استكشف الأدوات</NavItem><NavItem href="/mahzam">محزم</NavItem>
          <Link href="/owner" prefetch={false}>لوحة المؤجر</Link><Link href="/delivery" prefetch={false}>لوحة الدلفري</Link>
        </nav>
        <Link className="button button-primary header-cta" href="/explore">ابدأ الاستكشاف <span aria-hidden="true">←</span></Link>
      </div>
    </header>
  );
}

function NavItem({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href}>{children}</Link>;
}

function Footer() {
  const { data } = useDemoStore();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand"><Link href="/" className="brand brand-inverted"><BrandMark /><span className="brand-copy"><strong>{data.settings.nameAr}</strong><small>{data.settings.nameEn}</small></span></Link><p>{data.settings.description}</p><span className="footer-region">فلسطين · الضفة الغربية</span></div>
        <div className="footer-links"><h3>استكشف</h3><Link href="/explore">الأدوات</Link><Link href="/mahzam">المساعد محزم</Link><Link href="/">كيف تعمل المنصة؟</Link></div>
        <div className="footer-links"><h3>شارك معنا</h3><Link href="/owner">أضف أداة</Link><Link href="/delivery">فرص التوصيل</Link><Link href="/admin">إعدادات العرض التجريبي</Link></div>
        <div className="footer-links"><h3>تواصل ومعلومات</h3><span>{data.settings.contact}</span><span>سياسة الخصوصية <small>نص تجريبي</small></span><span>الشروط والأحكام <small>نص تجريبي</small></span></div>
      </div>
      <div className="container footer-bottom"><span>© 2026 {data.settings.nameAr} · نموذج عرض محلي</span><span>بيانات العرض محفوظة على هذا الجهاز فقط</span></div>
    </footer>
  );
}

function HomeView() {
  const { data } = useDemoStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const featured = data.tools.filter((tool) => tool.available).slice(0, 4);
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (city) params.set("city", city);
    router.push(`/explore${params.size ? `?${params.toString()}` : ""}`);
  }
  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-pip" /> {data.settings.tagline}</span><h1>{data.settings.heroTitle}</h1><p>{data.settings.heroText}</p>
            <div className="hero-actions"><Link className="button button-primary" href="/explore">استكشف الأدوات <span>←</span></Link><Link className="button button-outline" href="/mahzam"><span aria-hidden="true">✦</span> اسأل محزم</Link></div>
            <div className="hero-meta"><span className="hero-meta-icon">⌖</span><span>نبدأ من مدن الضفة الغربية</span><span className="meta-separator" /><span>تأجير يومي واضح</span></div>
          </div>
          <div className="hero-visual" aria-label="رسم توضيحي لأدوات متنوعة" role="img"><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-tool drill-visual"><span>🔩</span><small>أدوات جاهزة لمهمتك</small></div><div className="hero-tool box-visual"><span>🧰</span><small>شارك واستفد</small></div><div className="hero-sticker">قريب منك <b>⌖</b></div><span className="hero-spark spark-a">✦</span><span className="hero-spark spark-b">✳</span><div className="hero-circle">عدة<br/>محزم</div></div>
        </div>
        <div className="container"><form className="search-bar" onSubmit={submitSearch} aria-label="البحث في الأدوات"><label><span>ما الأداة التي تحتاجها؟</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="مثال: مثقاب، سلم، ماكينة تنظيف" /></label><label><span>في أي مدينة؟</span><select value={city} onChange={(event) => setCity(event.target.value)}><option value="">كل المدن</option>{cities.map((item) => <option key={item}>{item}</option>)}</select></label><button className="button button-primary" type="submit">ابحث <span>⌕</span></button></form></div>
      </section>
      <section className="section section-white"><div className="container"><SectionHeading eyebrow="اختَر فئتك" title="لكل مهمة، أداتها المناسبة" text="ابدأ من الفئة الأقرب لما تريد إنجازه."/><div className="category-grid">{data.categories.slice(0, 10).map((category) => <Link href={`/explore?category=${encodeURIComponent(category.id)}`} className="category-card" key={category.id}><span className="category-icon">{category.icon}</span><span>{category.name}</span><b>←</b></Link>)}</div><div className="section-action"><Link className="text-link" href="/explore">عرض كل الأدوات <span>←</span></Link></div></div></section>
      <section className="section"><div className="container"><div className="section-topline"><SectionHeading eyebrow="خيارات من الكتالوج" title="أدوات تساعدك تبدأ" text="بيانات أصحاب الأدوات والأسعار في هذا العرض تجريبية."/><Link className="text-link desktop-link" href="/explore">اكتشف المزيد ←</Link></div><ToolGrid tools={featured}/></div></section>
      <section className="section map-section"><div className="container map-layout"><div><SectionHeading eyebrow="على امتداد الضفة" title="اكتشف الأدوات في مدن قريبة" text="استعرض المواقع التجريبية واختر المدينة المناسبة لك."/><Link className="button button-dark" href="/explore">تصفّح المدن <span>←</span></Link></div><DemoMap/></div></section>
      <section className="section steps-section"><div className="container"><SectionHeading eyebrow="بكل بساطة" title="ثلاث خطوات، وأنت جاهز"/><div className="steps-grid"><Step number="١" title="ابحث عن الأداة" text="اكتب ما تحتاجه أو اطلب من محزم اقتراح الأدوات."/><Step number="٢" title="اختر المدة والاستلام" text="حدّد أيام الاستخدام واختر الاستلام الشخصي أو التوصيل."/><Step number="٣" title="استلم واستخدم" text="راجع تفاصيل طلبك واتبع شروط المؤجر."/></div><p className="demo-disclaimer">تدفق الاستكشاف والطلبات هنا لأغراض العرض، ولا ينشئ حجزاً أو التزاماً حقيقياً.</p></div></section>
      <section className="section benefits-section"><div className="container benefits-layout"><div><SectionHeading eyebrow="مشاركة أذكى" title="استخدم ما تحتاجه، وشارك ما تملك" text="تأجير الأدوات يساعدك على إنجاز المهام دون شراء معدات قد لا تحتاجها كثيراً."/><Link className="text-link" href="/owner">اعرض أداتك في النموذج التجريبي ←</Link></div><div className="benefits-grid"><Benefit icon="₪" title="وفّر المال" text="استأجر الأداة للأيام التي تحتاجها فقط."/><Benefit icon="⌖" title="خيارات أقرب" text="استكشف أدوات في مدن الضفة الغربية."/><Benefit icon="↔" title="استلام مرن" text="قارن الاستلام الشخصي والتوصيل التجريبي."/><Benefit icon="✦" title="إرشاد محزم" text="اكتشف أدوات مناسبة لمهمتك من الكتالوج."/></div></div></section>
      <section className="assistant-banner"><div className="container assistant-banner-inner"><div><span className="eyebrow eyebrow-light">مساعد الأدوات</span><h2>مش متأكد شو بتحتاج؟<br/><span>احكي لمحزم عن مهمتك.</span></h2><p>يبحث محزم محلياً في الأدوات التجريبية ويقترح خيارات موجودة في الكتالوج.</p><Link href="/mahzam" className="button button-warm">جرّب محزم <span>←</span></Link></div><div className="assistant-mini" aria-hidden="true"><div className="mini-chat-head"><span className="mahzam-avatar">م</span><span><b>محزم</b><small>معاينة محلية تفاعلية</small></span><span className="chat-status"/></div><div className="chat-bubble user-bubble">بدي أركّب رفوف بالبيت</div><div className="chat-bubble bot-bubble">خلّينا نبدأ بمثقاب مناسب، ويمكن تحتاج كمان ميزاناً وسلماً حسب ارتفاع الرف. هذه اقتراحات من الكتالوج التجريبي…</div><div className="mini-chat-input">اكتب مهمتك هنا <span>↑</span></div></div></div></section>
    </>
  );
}

function normalizeSearchText(text: string): string {
  return text.normalize("NFKC").toLowerCase()
    .replace(/[ـ\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/دريل|شنيور|\bdrill\b/g, "مثقاب");
}

function ExploreView() {
  const { data } = useDemoStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [sort, setSort] = useState("recommended");
  useEffect(() => {
    queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") ?? "");
      setCategory(params.get("category") ?? "");
      setCity(params.get("city") ?? "");
      const priceSort = params.get("sort");
      setSort(priceSort === "low" || priceSort === "high" ? priceSort : "recommended");
    });
  }, []);
  const filtered = useMemo(() => {
    const search = normalizeSearchText(query.trim());
    const results = data.tools.filter((tool) => (
      tool.available && (!category || tool.categoryId === category) && (!city || tool.city === city)
      && (!search || normalizeSearchText(`${tool.name} ${tool.description}`).includes(search))
    ));
    return results.sort((a, b) => sort === "low" ? a.dailyPriceAgorot - b.dailyPriceAgorot : sort === "high" ? b.dailyPriceAgorot - a.dailyPriceAgorot : Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [data.tools, query, category, city, sort]);
  return <section className="section explore-page"><div className="container"><div className="page-heading"><span className="eyebrow">كتالوج تجريبي · الضفة الغربية</span><h1>استكشف الأدوات</h1><p>ابحث وقارن الخيارات والأسعار اليومية من بيانات عرض محلية.</p></div><div className="explore-controls"><label>ابحث بالاسم<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="مثال: مثقاب كهربائي"/></label><label>التصنيف<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">كل التصنيفات</option>{data.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>المدينة<select value={city} onChange={(event) => setCity(event.target.value)}><option value="">كل المدن</option>{cities.map((item) => <option key={item}>{item}</option>)}</select></label><label>ترتيب السعر<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">مقترح</option><option value="low">الأقل سعراً</option><option value="high">الأعلى سعراً</option></select></label></div><p className="results-count">{filtered.length} أدوات في نتائج العرض</p>{filtered.length ? <ToolGrid tools={filtered}/> : <EmptyState title="لم نجد أدوات بهذا البحث" text="جرّب تغيير كلمة البحث أو المدينة أو التصنيف."/>}<div className="map-inline"><DemoMap/></div></div></section>;
}

function ToolDetail({ tool }: { tool: ToolListing }) {
  const { data, update } = useDemoStore();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [notice, setNotice] = useState("");
  const days = rentalDays(start, end);
  const rental = days * tool.dailyPriceAgorot;
  const deliveryFee = method === "delivery" ? getDeliveryFee(data, tool.vehicleRequirement) : 0;
  const rentalCommission = roundCommission(rental);
  const deliveryCommission = method === "delivery" ? roundCommission(deliveryFee) : 0;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!days) { setNotice("اختر تاريخ بداية ونهاية صحيحين. كل يوم تقويمي يُحسب يوماً كاملاً."); return; }
    if (method === "delivery" && tool.ownerId === DEMO_PROVIDER_ID) { setNotice("لا يمكن لمالك الأداة تنفيذ توصيل أداته."); return; }
    const bookingId = `demo-${tool.id}-${data.bookings.length + 1}-${start}-${end}`;
    update((current) => ({
      ...current,
      bookings: [{ id: bookingId, toolId: tool.id, renterName: "زائر تجريبي", startDate: start, endDate: end, rentalDays: days, rentalAmountAgorot: rental, deliveryFeeAgorot: deliveryFee, rentalCommissionAgorot: rentalCommission, deliveryCommissionAgorot: deliveryCommission, method, state: "pending", city: tool.city, ownerId: tool.ownerId }, ...current.bookings],
      deliveryRequests: method === "delivery" ? [{ id: `request-${bookingId}`, toolId: tool.id, toolName: tool.name, city: tool.city, area: tool.area, requirement: tool.vehicleRequirement, feeAgorot: deliveryFee, state: "open" }, ...current.deliveryRequests] : current.deliveryRequests,
    }));
    setNotice(`سُجّل طلب عرض محلي للأداة ${tool.name}. هذا ليس حجزاً حقيقياً ولن يتم تحصيل أي مبلغ.`);
  }
  return <section className="section detail-page"><div className="container"><p className="breadcrumbs"><Link href="/explore">الأدوات</Link><span>←</span>{tool.name}</p><div className="detail-layout"><div><ToolArtwork tool={tool} large/><div className="detail-badges"><span>{data.categories.find((category) => category.id === tool.categoryId)?.name ?? "أخرى"}</span><span>{tool.available ? "متاحة في بيانات العرض" : "غير متاحة"}</span></div><h1>{tool.name}</h1><p className="detail-location">⌖ {tool.city} · {tool.area} <span>★ {tool.rating.toFixed(1)} ({tool.reviews} تقييم تجريبي)</span></p><div className="detail-divider"/><p className="detail-description">{tool.description}</p><div className="owner-summary"><span className="owner-avatar">{tool.ownerName.slice(0,1)}</span><div><b>{tool.ownerName}</b><small>معلومات المؤجر تجريبية · لا يوجد حساب حقيقي</small></div></div><div className="detail-policy"><b>قبل إرسال الطلب</b><p>السعر باليوم الكامل. تاريخا البداية والنهاية مشمولان في عدد الأيام. توفر الأداة والطلب بيانات تجريبية ولا تمثل حجزاً فعلياً.</p></div></div>
      <form className="booking-card" onSubmit={submit}><span className="booking-rate"><b>{formatIls(tool.dailyPriceAgorot, data.settings.currency)}</b><small>لليوم الواحد</small></span><div className="booking-dates"><label>تاريخ البداية<input type="date" value={start} onChange={(event) => setStart(event.target.value)} required/></label><label>تاريخ النهاية<input type="date" value={end} min={start || undefined} onChange={(event) => setEnd(event.target.value)} required/></label></div><fieldset className="pickup-options"><legend>طريقة الاستلام</legend><label><input type="radio" name="pickup" checked={method === "pickup"} onChange={() => setMethod("pickup")}/> استلام شخصي <small>الدفع النقدي للمؤجر · دون رسوم توصيل</small></label><label><input type="radio" name="pickup" checked={method === "delivery"} onChange={() => setMethod("delivery")}/> توصيل مع إرجاع <small>الدفع النقدي لمقدم التوصيل · {formatIls(getDeliveryFee(data, tool.vehicleRequirement), data.settings.currency)} · {vehicleLabels[tool.vehicleRequirement]}</small></label></fieldset><div className="cost-lines"><div><span>مدة التأجير</span><b>{days || "—"} {days ? "يوم" : ""}</b></div><div><span>تكلفة التأجير</span><b>{formatIls(rental, data.settings.currency)}</b></div><div><span>رسوم التوصيل</span><b>{formatIls(deliveryFee, data.settings.currency)}</b></div><div className="cost-total"><span>الإجمالي التجريبي</span><b>{formatIls(rental + deliveryFee, data.settings.currency)}</b></div></div><p className="micro-copy">معاينة فقط. لا يوجد دفع إلكتروني أو تحصيل نقدي.</p><button className="button button-primary button-full" type="submit">أرسل طلباً تجريبياً</button>{notice ? <p className="notice" role="status">{notice}</p> : null}</form></div></div></section>;
}

function OwnerView() {
  const { data, update } = useDemoStore();
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState("");
  const owned = data.tools.filter((tool) => tool.ownerId === DEMO_OWNER_ID);
  const editing = data.tools.find((tool) => tool.id === editingId);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const price = Number(form.get("price"));
    if (!name || !Number.isFinite(price) || price < 1) { setNotice("أدخل اسماً وسعراً يومياً صحيحين."); return; }
    const existing = editing;
    const selectedCategory = String(form.get("category") ?? "other");
    const selectedCity = String(form.get("city") ?? cities[0]);
    const imageValue = String(form.get("imageUrl") ?? "").trim();
    let imageUrl: string | undefined;
    if (imageValue) {
      try {
        const parsed = new URL(imageValue);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Only web image links are supported");
        imageUrl = parsed.href;
      } catch { setNotice("أدخل رابط صورة صالحاً يبدأ بـ https:// أو http://."); return; }
    }
    const tool: ToolListing = { id: existing?.id ?? `my-tool-${Date.now()}`, name, categoryId: selectedCategory, description: String(form.get("description") ?? "").trim() || "وصف تجريبي أضافه المؤجر.", dailyPriceAgorot: Math.round(price * 100), city: selectedCity, area: String(form.get("area") ?? "منطقة تجريبية"), ownerName: "مؤجر تجريبي", ownerId: DEMO_OWNER_ID, rating: existing?.rating ?? 0, reviews: existing?.reviews ?? 0, available: form.get("available") === "on", vehicleRequirement: String(form.get("vehicle") ?? "motorcycle") as ToolListing["vehicleRequirement"], icon: existing?.icon ?? "🧰", tone: existing?.tone ?? "mint", imageUrl };
    update((current) => ({ ...current, tools: upsertTool(current.tools, tool) }));
    setEditingId(""); setNotice(existing ? "تم تحديث الأداة في بيانات هذا الجهاز." : "تمت إضافة الأداة إلى الكتالوج التجريبي.");
    event.currentTarget.reset();
  }
  function remove(id: string) { if (!window.confirm("حذف هذه الأداة من بيانات العرض المحلية؟")) return; update((current) => ({ ...current, tools: current.tools.filter((tool) => tool.id !== id) })); setNotice("حُذفت الأداة من كتالوج العرض."); }
  return <section className="section dashboard-page"><div className="container"><DashboardHeading eyebrow="مساحة المؤجر" title="أدواتك في نموذج العرض" text="أضف أدواتك وعدّل تفاصيلها. التغييرات تظهر فوراً في صفحة الاستكشاف على هذا الجهاز."/><div className="demo-warning"><b>لوحة تجريبية بلا تسجيل دخول.</b> أي زائر لهذا المتصفح يمكنه تعديل بيانات العرض؛ لا تضع معلومات شخصية.</div><div className="owner-layout"><form key={editingId || "new-tool"} className="form-card" onSubmit={save}><h2>{editing ? "تعديل الأداة" : "أضف أداة"}</h2><p>السعر اليومي بالشيكل، محفوظ محلياً على هذا الجهاز.</p><label>اسم الأداة<input name="name" defaultValue={editing?.name ?? ""} required placeholder="مثال: مثقاب كهربائي"/></label><div className="form-row"><label>السعر اليومي (₪)<input name="price" type="number" min="1" step="0.5" defaultValue={editing ? editing.dailyPriceAgorot / 100 : ""} required/></label><label>التصنيف<select name="category" defaultValue={editing?.categoryId ?? "other"}>{data.categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label></div><label>الوصف<textarea name="description" rows={3} defaultValue={editing?.description ?? ""} placeholder="ما الذي يميز هذه الأداة؟"/></label><label>???? ???? ???????<input name="imageUrl" type="url" defaultValue={editing?.imageUrl ?? ""} placeholder="https://example.com/tool.jpg"/><small>??? ?? ???? ??????? ???? ????? ???????? ??????.</small></label><div className="form-row"><label>المدينة<select name="city" defaultValue={editing?.city ?? cities[0]}>{cities.map((city) => <option key={city}>{city}</option>)}</select></label><label>المنطقة<input name="area" defaultValue={editing?.area ?? ""} placeholder="الحي أو المنطقة"/></label></div><label>المركبة اللازمة للنقل<select name="vehicle" defaultValue={editing?.vehicleRequirement ?? "motorcycle"}><option value="motorcycle">دراجة نارية</option><option value="small-car">سيارة صغيرة</option><option value="large-vehicle">مركبة كبيرة</option></select></label><label className="check-label"><input name="available" type="checkbox" defaultChecked={editing?.available ?? true}/> متاحة في بيانات العرض</label><button className="button button-primary button-full" type="submit">{editing ? "حفظ التعديل" : "إضافة إلى الكتالوج"}</button>{editing ? <button type="button" className="button button-quiet button-full" onClick={() => setEditingId("")}>إلغاء التعديل</button> : null}{notice ? <p className="notice" role="status">{notice}</p> : null}</form><div className="owned-list"><div className="list-heading"><div><h2>أدوات المؤجر التجريبي</h2><p>{owned.length} أداة مرتبطة بهذا الملف التجريبي</p></div><Link href="/explore" className="text-link">معاينة الكتالوج ←</Link></div>{owned.length ? <div className="owned-cards">{owned.map((tool) => <article className="owned-card" key={tool.id}><ToolArtwork tool={tool}/><div className="owned-card-body"><span className={`availability ${tool.available ? "is-available" : "is-unavailable"}`}>{tool.available ? "متاحة" : "متوقفة"}</span><h3>{tool.name}</h3><p>{tool.city} · {tool.area}</p><b>{formatIls(tool.dailyPriceAgorot)} <small>لليوم</small></b><div className="owned-actions"><button type="button" onClick={() => { setEditingId(tool.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>تعديل</button><button type="button" onClick={() => remove(tool.id)}>حذف</button><Link href={`/tools/${tool.id}`}>التفاصيل</Link></div></div></article>)}</div> : <EmptyState title="لا توجد أدوات بعد" text="أضف أول أداة من النموذج لتظهر في صفحة الاستكشاف."/>}</div></div></div></section>;
}

function DeliveryView() {
  const { data, update } = useDemoStore();
  const [vehicle, setVehicle] = useState<ToolListing["vehicleRequirement"]>("small-car");
  const [notice, setNotice] = useState("");
  const requests = data.deliveryRequests.filter((request) => request.state === "open");
  function decide(request: DeliveryRequest, state: "accepted" | "declined") {
    const tool = data.tools.find((item) => item.id === request.toolId);
    if (state === "accepted" && tool?.ownerId === DEMO_PROVIDER_ID) { setNotice("مرفوض: لا يجوز لمؤجر الأداة توصيل أداته الخاصة."); return; }
    if (state === "accepted" && request.requirement !== vehicle) { setNotice(`المركبة المحددة لا تطابق المتطلب (${vehicleLabels[request.requirement]}).`); return; }
    let accepted = false;
    update((current) => ({ ...current, deliveryRequests: current.deliveryRequests.map((item) => {
      if (item.id !== request.id || item.state !== "open") return item;
      accepted = true;
      return { ...item, state, providerId: state === "accepted" ? DEMO_PROVIDER_ID : undefined, providerName: state === "accepted" ? "مقدم توصيل تجريبي" : undefined };
    }) }));
    setNotice(accepted ? state === "accepted" ? "قُبل الطلب محلياً بواسطة مقدم التوصيل التجريبي. لا يوجد إسناد فعلي." : "تم إخفاء الطلب من قائمة العرض." : "تم التعامل مع الطلب في علامة تبويب أخرى.");
  }
  return <section className="section dashboard-page"><div className="container"><DashboardHeading eyebrow="فرص التوصيل" title="طلبات مناسبة لمركبتك" text="في المنصة الفعلية، يختار مقدم التوصيل الطلب المفتوح المناسب له. هنا نسجل القبول محلياً فقط."/><div className="demo-warning"><b>عرض توضيحي.</b> لا يوجد موقع حي أو تتبع أو إسناد حقيقي. لا يُسمح لمالك الأداة بتوصيلها بنفسه.</div><div className="provider-controls"><label>مركبتك في العرض<select value={vehicle} onChange={(event) => setVehicle(event.target.value as ToolListing["vehicleRequirement"])}><option value="motorcycle">دراجة نارية</option><option value="small-car">سيارة صغيرة</option><option value="large-vehicle">مركبة كبيرة</option></select></label><span>يتم عرض الطلبات المفتوحة فقط · نفس المقدم يتولى الذهاب والعودة في النموذج المعتمد.</span></div>{notice ? <p className="notice" role="status">{notice}</p> : null}<div className="delivery-list">{requests.map((request) => { const tool = data.tools.find((item) => item.id === request.toolId); const ownTool = tool?.ownerId === DEMO_PROVIDER_ID; const compatible = request.requirement === vehicle; return <article className="delivery-request" key={request.id}><span className="request-icon">⇢</span><div className="request-main"><span className="eyebrow">طلب توصيل تجريبي</span><h2>{request.toolName}</h2><p>⌖ {request.city} · {request.area}</p><div className="request-tags"><span>المطلوب: {vehicleLabels[request.requirement]}</span><span>توصيل وإرجاع</span>{ownTool ? <span className="danger-tag">أداة تخص المؤجر</span> : null}</div></div><div className="request-side"><b>{formatIls(request.feeAgorot)} <small>إجمالي الخدمة</small></b><span>صافي مقدم التوصيل التجريبي بعد عمولة 10%: {formatIls(request.feeAgorot - roundCommission(request.feeAgorot))}</span><button className="button button-primary" type="button" disabled={ownTool || !compatible} onClick={() => decide(request, "accepted")}>{ownTool ? "غير مسموح" : compatible ? "قبول الطلب" : "مركبتك غير مناسبة"}</button><button className="text-button" type="button" onClick={() => decide(request, "declined")}>إخفاء من العرض</button></div></article>; })}{!requests.length ? <EmptyState title="لا توجد طلبات مفتوحة" text="ستظهر هنا الطلبات الجديدة المسجلة في النموذج المحلي."/> : null}</div></div></section>;
}

function AdminView() {
  const { data, update, reset } = useDemoStore();
  const [notice, setNotice] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState("");
  function updateSetting(key: keyof typeof data.settings, value: string) {
    if (["motorcycleFeeAgorot", "smallCarFeeAgorot", "largeVehicleFeeAgorot"].includes(key)) {
      const amount = Math.max(0, Math.round(Number(value) * 100));
      update((current) => ({ ...current, settings: { ...current.settings, [key]: amount } }));
    } else update((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  }
  function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = newCategory.trim(); if (!label) return;
    const category: Category = editingCategory ? { ...(data.categories.find((item) => item.id === editingCategory) ?? { id: editingCategory, icon: "✳" }), name: label } : { id: `custom-${Date.now()}`, name: label, icon: "✳" };
    update((current) => ({ ...current, categories: upsertCategory(current.categories, category) })); setNewCategory(""); setEditingCategory(""); setNotice("تم تحديث التصنيفات محلياً.");
  }
  function deleteCategory(id: string) { const linked = data.tools.some((tool) => tool.categoryId === id); if (linked) { setNotice("لا يمكن حذف تصنيف مرتبط بأدوات. انقل الأدوات إلى تصنيف آخر أولاً."); return; } update((current) => ({ ...current, categories: current.categories.filter((item) => item.id !== id) })); setNotice("حُذف التصنيف من بيانات العرض."); }
  function updateTool(id: string, field: "dailyPriceAgorot" | "available", value: number | boolean) { update((current) => ({ ...current, tools: current.tools.map((tool) => tool.id === id ? { ...tool, [field]: value } : tool) })); }
  return <section className="section admin-page"><div className="container"><DashboardHeading eyebrow="إعدادات النموذج المحلي" title="إدارة محتوى العرض" text="عدّل اسم المنصة ونصوصها ورسوم التوصيل والتصنيفات. تُحفظ الإعدادات في متصفح هذا الجهاز."/><div className="demo-warning"><b>ليس نظام إدارة محمياً.</b> لا يوجد تسجيل دخول أو صلاحيات أو اتصال بالخادم؛ تجنب حفظ بيانات خاصة.</div>{notice ? <p role="status" className="notice">{notice}</p> : null}<section className="admin-panel"><div className="panel-title"><div><h2>هوية ومحتوى الموقع</h2><p>تتحدث الصفحة الرئيسية بعد الحفظ مباشرةً.</p></div><span className="panel-icon">✎</span></div><div className="admin-settings-grid"><SettingField label="اسم المنصة بالعربية" value={data.settings.nameAr} onSave={(value) => updateSetting("nameAr", value)}/><SettingField label="الاسم الإنجليزي" value={data.settings.nameEn} onSave={(value) => updateSetting("nameEn", value)}/><SettingField label="الشعار النصي" value={data.settings.tagline} onSave={(value) => updateSetting("tagline", value)}/><SettingField label="العملة المعروضة" value={data.settings.currency} onSave={(value) => updateSetting("currency", value)}/><SettingField label="عنوان الصفحة الرئيسية" value={data.settings.heroTitle} onSave={(value) => updateSetting("heroTitle", value)}/><SettingField label="وصف الصفحة الرئيسية" value={data.settings.heroText} multiline onSave={(value) => updateSetting("heroText", value)}/><SettingField label="وصف المنصة" value={data.settings.description} multiline onSave={(value) => updateSetting("description", value)}/><SettingField label="معلومات التواصل التجريبية" value={data.settings.contact} onSave={(value) => updateSetting("contact", value)}/></div></section>
    <section className="admin-panel"><div className="panel-title"><div><h2>رسوم التوصيل</h2><p>رسوم الذهاب والإرجاع منفصلة عن تكلفة التأجير والعمولات.</p></div><span className="panel-icon">₪</span></div><div className="fee-settings"><SettingField label="الدراجة النارية (₪)" value={String(data.settings.motorcycleFeeAgorot / 100)} type="number" onSave={(value) => updateSetting("motorcycleFeeAgorot", value)}/><SettingField label="السيارة الصغيرة (₪)" value={String(data.settings.smallCarFeeAgorot / 100)} type="number" onSave={(value) => updateSetting("smallCarFeeAgorot", value)}/><SettingField label="المركبة الكبيرة (₪)" value={String(data.settings.largeVehicleFeeAgorot / 100)} type="number" onSave={(value) => updateSetting("largeVehicleFeeAgorot", value)}/></div><p className="settings-note">السعر المعتمد مبدئياً للدراجة والسيارة الصغيرة 30 ₪ للتوصيل والإرجاع داخل المدينة. تسعير المركبة الكبيرة في هذا النموذج قابل للتغيير ولا يمثل اعتماداً تشغيلياً.</p></section>
    <section className="admin-panel"><div className="panel-title"><div><h2>التصنيفات</h2><p>يمكن إضافة تصنيف أو إعادة تسميته أو حذفه إن لم يرتبط بأدوات.</p></div><span className="panel-icon">▦</span></div><form className="category-admin-form" onSubmit={saveCategory}><label className="sr-only" htmlFor="new-category">اسم التصنيف</label><input id="new-category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="اسم التصنيف"/><button className="button button-primary" type="submit">{editingCategory ? "حفظ الاسم" : "إضافة تصنيف"}</button>{editingCategory ? <button className="text-button" type="button" onClick={() => { setEditingCategory(""); setNewCategory(""); }}>إلغاء</button> : null}</form><div className="category-admin-list">{data.categories.map((category) => <div key={category.id}><span>{category.icon} {category.name}</span><button type="button" onClick={() => { setEditingCategory(category.id); setNewCategory(category.name); }}>تعديل</button><button type="button" onClick={() => deleteCategory(category.id)}>حذف</button></div>)}</div></section>
    <section className="admin-panel"><div className="panel-title"><div><h2>كتالوج أدوات العرض</h2><p>تغييرات الإدارة تظهر في الاستكشاف والتوصيات المحلية.</p></div><span className="panel-icon">⚒</span></div><div className="admin-tool-list">{data.tools.map((tool) => <article key={tool.id}><span className="admin-tool-icon">{tool.icon}</span><div><b>{tool.name}</b><small>{tool.city} · {tool.ownerName}</small></div><label>سعر اليوم (₪)<input aria-label={`السعر اليومي: ${tool.name}`} type="number" min="0" step="0.5" value={tool.dailyPriceAgorot / 100} onChange={(event) => updateTool(tool.id, "dailyPriceAgorot", Math.round(Number(event.target.value) * 100))}/></label><label className="check-label"><input type="checkbox" checked={tool.available} onChange={(event) => updateTool(tool.id, "available", event.target.checked)}/> متاحة</label></article>)}</div></section>
    <section className="admin-panel reset-panel"><div><h2>إعادة بيانات العرض</h2><p>يعيد هذا الإجراء الأدوات والإعدادات والتصنيفات التجريبية إلى حالتها الأولية في هذا المتصفح.</p></div><button type="button" className="button button-danger" onClick={() => { if (window.confirm("إعادة جميع بيانات العرض المحلية؟ ستفقد التعديلات الحالية في هذا المتصفح.")) { reset(); setNotice("أعيدت البيانات الافتراضية."); } }}>إعادة البيانات الافتراضية</button></section></div></section>;
}

function SettingField({ label, value, onSave, type = "text", multiline = false }: { label: string; value: string; onSave: (value: string) => void; type?: string; multiline?: boolean }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => { queueMicrotask(() => setDraft(value)); }, [value]);
  const changed = draft !== value;
  return <label className="setting-field"><span>{label}</span>{multiline ? <textarea rows={3} value={draft} onChange={(event) => setDraft(event.target.value)}/> : <input type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? 0.5 : undefined} value={draft} onChange={(event) => setDraft(event.target.value)}/>}<button type="button" disabled={!changed} onClick={() => onSave(draft)}>{changed ? "حفظ" : "محفوظ"}</button></label>;
}

function ToolGrid({ tools }: { tools: ToolListing[] }) {
  return <div className="tool-grid">{tools.map((tool) => <ToolCard tool={tool} key={tool.id}/>)}</div>;
}

function ToolCard({ tool }: { tool: ToolListing }) {
  const category = useDemoStore().data.categories.find((item) => item.id === tool.categoryId)?.name ?? "أخرى";
  return <article className="tool-listing-card"><Link className="tool-card-link" href={`/tools/${tool.id}`} aria-label={`تفاصيل ${tool.name}`}><ToolArtwork tool={tool}/><div className="tool-card-content"><span className="tool-category">{category}</span><h3>{tool.name}</h3><p className="tool-owner">{tool.ownerName} <span>·</span> {tool.city}</p><div className="tool-card-footer"><span className="tool-price"><b>{formatIls(tool.dailyPriceAgorot)}</b><small> / يوم</small></span><span className="rating">★ {tool.rating.toFixed(1)} <small>({tool.reviews})</small></span></div></div></Link></article>;
}

function ToolArtwork({ tool, large = false }: { tool: ToolListing; large?: boolean }) {
  const [failedUrl, setFailedUrl] = useState("");
  const imageUrl = tool.imageUrl || DEMO_TOOL_PHOTOS[tool.id];
  const showPhoto = imageUrl && imageUrl !== failedUrl;

  return (
    <div className={`tool-artwork tone-${tool.tone}${large ? " artwork-large" : ""}${showPhoto ? " artwork-photo" : ""}`} aria-label={`صورة توضيحية للأداة ${tool.name}`} role="img">
      {showPhoto ? (
        <Image src={imageUrl} alt="" fill unoptimized sizes="(max-width: 720px) 100vw, 40vw" className={tool.imageUrl ? "tool-image" : "tool-image demo-tool-photo"} onError={() => setFailedUrl(imageUrl)} />
      ) : (
        <>
          <div className="artwork-orb" />
          <span className="artwork-icon" aria-hidden="true">{tool.icon}</span>
          <span className="artwork-spark" aria-hidden="true">✦</span>
        </>
      )}
      <span className="artwork-label">{tool.name}</span>
    </div>
  );
}

function DemoMap() {
  return <div className="demo-map" role="img" aria-label="خريطة توضيحية لمواقع تجريبية في مدن الضفة الغربية"><div className="map-land"><span className="map-road road-one"/><span className="map-road road-two"/><span className="map-road road-three"/>{[{ name: "جنين", className: "city-jenin" }, { name: "نابلس", className: "city-nablus" }, { name: "رام الله", className: "city-ramallah" }, { name: "أريحا", className: "city-jericho" }, { name: "بيت لحم", className: "city-bethlehem" }, { name: "الخليل", className: "city-hebron" }].map((city) => <span className={`map-city ${city.className}`} key={city.name}><i/>{city.name}</span>)}</div><div className="map-caption"><span>⌖</span> مواقع توضيحية فقط · ليست إحداثيات حقيقية</div></div>;
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) { return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text ? <p>{text}</p> : null}</div>; }
function Step({ number, title, text }: { number: string; title: string; text: string }) { return <article className="step-card"><span className="step-number">{number}</span><h3>{title}</h3><p>{text}</p></article>; }
function Benefit({ icon, title, text }: { icon: string; title: string; text: string }) { return <article className="benefit-card"><span>{icon}</span><h3>{title}</h3><p>{text}</p></article>; }
function DashboardHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) { return <div className="dashboard-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>; }
function EmptyState({ title, text }: { title: string; text: string }) { return <div className="empty-state"><span>⌕</span><h2>{title}</h2><p>{text}</p></div>; }
function NotFound() { return <div className="section"><div className="container"><EmptyState title="الأداة غير موجودة" text="قد تكون أزيلت من الكتالوج التجريبي."/><Link className="button button-primary" href="/explore">العودة للأدوات</Link></div></div>; }
