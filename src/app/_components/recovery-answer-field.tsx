import { RECOVERY_QUESTION } from "@/lib/account-recovery";
import { translate, type SiteLanguage } from "@/lib/site-language";

export function RecoveryAnswerField({ setup = false, language }: { setup?: boolean; language: SiteLanguage }) {
  return <label>
    {translate(language, RECOVERY_QUESTION, "What secret phrase did you choose for password recovery?")}
    <input name="recoveryAnswer" type="password" autoComplete="off" minLength={8} maxLength={120} required />
    {setup && <small>{translate(language, "اختار عبارة خاصة فيك من ٨ أحرف أو أكثر، مختلفة عن كلمة السر.", "Choose a private phrase of at least 8 characters that differs from your password.")}</small>}
  </label>;
}
