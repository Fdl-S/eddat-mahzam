"use server";

import { redirect } from "next/navigation";
import { DEMO_CITIES } from "@/lib/demo-data";
import { normalizeRecoveryAnswer, validRecoveryAnswer } from "@/lib/account-recovery";
import { authenticate, recoverPassword, register, setRecoveryAnswer } from "@/lib/local-market";
import { clearSession, currentActor, startSession } from "@/lib/local-session";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const field = (form: FormData, name: string) => String(form.get(name) ?? "");
const validEmail = (email: string) => email.length <= 254 && emailPattern.test(email);
const validPassword = (password: string) => password.length >= 8 && password.length <= 128;
const differentSecrets = (password: string, answer: string) => normalizeRecoveryAnswer(password) !== normalizeRecoveryAnswer(answer);

export async function loginAction(form: FormData) {
  const email = field(form, "email").trim().toLowerCase();
  const password = field(form, "password");
  if (!validEmail(email) || !password || password.length > 128) redirect("/auth/login?error=login");
  const result = authenticate(email, password);
  if (result.status === "limited") redirect("/auth/login?message=wait");
  if (result.status !== "ok") redirect("/auth/login?error=login");
  if (!(await startSession(result.id, result.credential))) redirect("/auth/login?error=login");
  redirect("/");
}

export async function signupAction(form: FormData) {
  const name = field(form, "fullName").trim();
  const email = field(form, "email").trim().toLowerCase();
  const password = field(form, "password");
  const recoveryAnswer = field(form, "recoveryAnswer");
  const role = form.get("role");
  const city = String(form.get("city") ?? "");
  const vehicle = form.get("vehicle");
  if (name.length < 2 || name.length > 80 || !validEmail(email) || !validPassword(password)
    || (role !== "renter" && role !== "owner" && role !== "delivery") || !DEMO_CITIES.includes(city) || form.get("terms") !== "agree") {
    redirect("/auth/signup?error=invalid");
  }
  if (!validRecoveryAnswer(recoveryAnswer) || !differentSecrets(password, recoveryAnswer)) redirect("/auth/signup?error=recovery");
  if (role === "delivery" && vehicle !== "motorcycle" && vehicle !== "small-car" && vehicle !== "large-vehicle") redirect("/auth/signup?error=vehicle");
  const selectedVehicle = vehicle === "motorcycle" || vehicle === "small-car" || vehicle === "large-vehicle" ? vehicle : null;
  const id = register({ name, email, password, role, city, vehicle: role === "delivery" ? selectedVehicle : null, recoveryAnswer });
  if (!id) redirect("/auth/signup?error=signup");
  await startSession(id);
  redirect("/");
}

export async function passwordRecoveryAction(form: FormData) {
  const email = field(form, "email").trim().toLowerCase();
  const answer = field(form, "recoveryAnswer");
  const password = field(form, "newPassword");
  if (!validEmail(email) || !validRecoveryAnswer(answer) || !validPassword(password) || password !== field(form, "confirmPassword") || !differentSecrets(password, answer)) {
    redirect("/auth/reset-password?error=invalid");
  }

  const result = recoverPassword(email, answer, password);
  if (result === "limited") redirect("/auth/reset-password?message=wait");
  if (result !== "ok") redirect("/auth/reset-password?error=incorrect");
  await clearSession();
  redirect("/auth/login?message=recovered");
}

export async function saveRecoveryAnswerAction(form: FormData) {
  const actor = await currentActor();
  if (!actor) redirect("/auth/login");
  const password = field(form, "password");
  const answer = field(form, "recoveryAnswer");
  if (!validPassword(password) || !validRecoveryAnswer(answer) || !differentSecrets(password, answer)) redirect("/account?security=invalid#security");
  const result = authenticate(actor.email, password);
  if (result.status !== "ok") redirect(`/account?security=${result.status === "limited" ? "wait" : "incorrect"}#security`);
  if (!setRecoveryAnswer(actor.id, answer, result.credential)) redirect("/account?security=incorrect#security");
  redirect("/account?security=saved#security");
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}
