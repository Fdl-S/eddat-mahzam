import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { AuthHeader } from "@/app/_components/site-settings";
import { translate } from "@/lib/site-language";
import { getSitePreferences } from "@/lib/site-preferences";
import { currentActor } from "@/lib/local-session";

type Props = {
  searchParams: Promise<{ error?: string; message?: string }>;
};

async function LoginContent({ searchParams }: Props) {
  const [params, actor, preferences] = await Promise.all([searchParams, currentActor(), getSitePreferences()]);
  if (actor) redirect("/");

  const { language } = preferences;
  const t = (ar: string, en: string) => translate(language, ar, en);
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <AuthHeader preferences={preferences} />

        <section className="auth-card">
          <div className="auth-kicker"><span /> {t("بوابة الوصول الآمن", "Account access")}</div>
          <h1>{t("مرحباً بعودتك", "Welcome back")}</h1>
          <p className="auth-description">{t("سجّل الدخول لمتابعة أدواتك وطلبات التأجير.", "Sign in to manage tools and rental requests.")}</p>

          {params.error === "login" && (
            <p className="auth-alert" role="alert">
              {t("البريد الإلكتروني أو كلمة السر غلط. تأكد منهم وجرّب مرة ثانية.", "The email or password is incorrect. Check both and try again.")}
            </p>
          )}

          {params.message === "recovered" && (
            <p className="auth-success" role="status">
              {t("تغيّرت كلمة السر. سجّل الدخول بكلمة السر الجديدة.", "Your password was changed. Sign in with your new password.")}
            </p>
          )}
          {params.message === "wait" && <p className="auth-description" role="status">{t("وصلت للحد المؤقت لمحاولات الدخول. انتظر ربع ساعة أو استخدم استرجاع كلمة السر.", "Too many sign-in attempts. Wait 15 minutes or reset your password.")}</p>}

          <form action={loginAction} className="auth-form">
            <label>
              {t("البريد الإلكتروني", "Email address")}
              <input name="email" type="email" autoComplete="email" placeholder="name@example.com" maxLength={254} required />
            </label>
            <label>
              {t("كلمة المرور", "Password")}
              <input name="password" type="password" autoComplete="current-password" placeholder={t("أدخل كلمة المرور", "Enter your password")} maxLength={128} required />
            </label>
            <button className="auth-submit" type="submit">{t("تسجيل الدخول", "Sign in")} <span aria-hidden="true">{t("←", "→")}</span></button>
          </form>

          <p className="auth-switch"><Link href="/auth/reset-password">{t("نسيت كلمة السر؟", "Forgot your password?")}</Link></p>

          <p className="auth-switch">
            {t("ليس لديك حساب؟", "Don’t have an account?")} <Link href="/auth/signup">{t("أنشئ حساباً جديداً", "Create an account")}</Link>
          </p>
        </section>

        <p className="auth-footnote">EDDAT MAHZAM <span>•</span> {t("منصة تأجير الأدوات", "Tool rentals")}</p>
      </div>
    </main>
  );
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <Suspense fallback={null}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
