import Link from "next/link";
import { Suspense } from "react";
import { passwordRecoveryAction } from "@/app/actions/auth";
import { AuthHeader } from "@/app/_components/site-settings";
import { translate } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { RecoveryAnswerField } from "@/app/_components/recovery-answer-field";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

async function RecoveryForm({ searchParams }: Props) {
  const [params, preferences] = await Promise.all([searchParams, getSitePreferences()]);
  const { language } = preferences;
  const t = (ar: string, en: string) => translate(language, ar, en);
  return <main className="auth-page"><div className="auth-shell">
    <AuthHeader preferences={preferences} />
    <section className="auth-card">
      <h1>{t("استرجاع كلمة السر", "Reset your password")}</h1>
      <p className="auth-description">{t("اكتب بريد الحساب وجواب الأمان، واختار كلمة سر جديدة.", "Enter your account email and security answer, then choose a new password.")}</p>
      {params.error === "invalid" && <p className="auth-alert" role="alert">{t("راجع البيانات. تأكيد كلمة السر لازم يطابق الكلمة الجديدة، والجواب لازم يختلف عنها.", "Check your details. Both passwords must match, and your security answer must differ from your new password.")}</p>}
      {params.error === "incorrect" && <p className="auth-alert" role="alert">{t("ما قدرنا نتحقق من البيانات. تأكد من البريد وجواب الأمان.", "We couldn’t verify your details. Check your email and security answer.")}</p>}
      {params.message === "wait" && <p className="auth-description" role="status">{t("وصلت للحد المؤقت لمحاولات الاسترجاع. انتظر ربع ساعة وجرّب مرة ثانية.", "Too many reset attempts. Wait 15 minutes and try again.")}</p>}
      <form action={passwordRecoveryAction} className="auth-form">
        <label>{t("البريد الإلكتروني", "Email address")}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <RecoveryAnswerField language={language} />
        <label>{t("كلمة السر الجديدة", "New password")}<input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
        <label>{t("تأكيد كلمة السر الجديدة", "Confirm new password")}<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
        <button className="auth-submit" type="submit">{t("احفظ كلمة السر الجديدة", "Save new password")}</button>
      </form>
      <p className="auth-switch"><Link href="/auth/login">{t("رجوع لتسجيل الدخول", "Back to sign in")}</Link></p>
    </section>
  </div></main>;
}

export default function ResetPasswordPage(props: Props) {
  return <Suspense fallback={null}><RecoveryForm {...props} /></Suspense>;
}
