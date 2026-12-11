export const RECOVERY_QUESTION = "شو العبارة السرّية اللي اخترتها لاسترجاع كلمة السر؟";

export function normalizeRecoveryAnswer(answer: string) {
  return answer.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

export function validRecoveryAnswer(answer: string) {
  const normalized = normalizeRecoveryAnswer(answer);
  return answer.length <= 120 && normalized.length >= 8;
}
