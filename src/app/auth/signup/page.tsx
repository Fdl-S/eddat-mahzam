import Link from "next/link";
import { Suspense } from "react";
import { signupAction } from "@/app/actions/auth";
import { AuthHeader } from "@/app/_components/site-settings";
import { translate } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { RegistrationFields } from "@/app/_components/registration-fields";
import { RecoveryAnswerField } from "@/app/_components/recovery-answer-field";

type Props = {
  searchParams: Promise<{ error?: string; role?: string }>;
};

async function SignupContent({ searchParams }: Props) {
  const [params, preferences] = await Promise.all([searchParams, getSitePreferences()]);

  const { language } = preferences;
  const t = (ar: string, en: string) => translate(language, ar, en);
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <AuthHeader preferences={preferences} />

        <section className="auth-card">
          <div className="auth-kicker"><span /> {t("انضم إلى مجتمع الأدوات", "Join the tool rental community")}</div>
          <h1>{t("أنشئ حسابك", "Create your account")}</h1>
          <p className="auth-description">{t("ابدأ باستكشاف الأدوات أو اعرض أدواتك للتأجير.", "Browse the catalog or list your own tools for rent.")}</p>

          {params.error && (
            <p className="auth-alert" role="alert">
              {params.error === "signup" ? t("البريد مستخدم. سجّل الدخول أو جرّب بريدًا تجريبيًا آخر.", "This email is already in use. Sign in or use another demo email.") : params.error === "recovery" ? t("اختار جواب أمان من ٨ أحرف أو أكثر، مختلف عن كلمة السر.", "Choose a security answer of at least 8 characters that differs from your password.") : t("راجع البيانات ونوع الحساب والموافقة على الشروط. كلمة المرور ٨ أحرف على الأقل.", "Check your details, account type, and agreement to the terms. Use at least 8 characters for your password.")}
            </p>
          )}

          <form action={signupAction} className="auth-form">
            <label>
              {t("الاسم الكامل", "Full name")}
              <input name="fullName" type="text" autoComplete="name" placeholder={t("اكتب اسمك الكامل", "Enter your full name")} minLength={2} maxLength={80} required />
            </label>
            <label>
              {t("البريد الإلكتروني", "Email address")}
              <input name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
            </label>
            <label>
              {t("كلمة المرور", "Password")}
              <input name="password" type="password" autoComplete="new-password" placeholder={t("8 أحرف على الأقل", "At least 8 characters")} minLength={8} maxLength={128} required />
            </label>
            <RegistrationFields initial={params.role} />
            <RecoveryAnswerField setup language={language} />
            <label className="auth-check"><input type="checkbox" name="terms" value="agree" required /><span>{t("قرأت", "I have read and agree to the")} <Link href="/help#terms">{t("الشروط", "Terms")}</Link>{t(" و", " and ")}<Link href="/help#privacy">{t("سياسة الخصوصية", "Privacy Policy")}</Link>{t(" وأوافق عليهما.", ".")}</span></label>
            <button className="auth-submit" type="submit">{t("إنشاء الحساب", "Create account")} <span aria-hidden="true">{t("←", "→")}</span></button>
          </form>

          <p className="auth-switch">
            {t("لديك حساب بالفعل؟", "Already have an account?")} <Link href="/auth/login">{t("سجّل الدخول", "Sign in")}</Link>
          </p>
        </section>

        <p className="auth-footnote">EDDAT MAHZAM <span>•</span> {t("منصة تأجير الأدوات", "Tool rentals")}</p>
      </div>
    </main>
  );
}

export default function SignupPage({ searchParams }: Props) {
  return (
    <Suspense fallback={null}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
