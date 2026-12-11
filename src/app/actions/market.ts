"use server";

import { redirect } from "next/navigation";
import { DEFAULT_CATEGORIES } from "@/lib/demo-data";
import { marketToday, rentalRange } from "@/lib/catalog-filters";
import { bookTool, cancelRequest, courierStep, decideBooking, reviewAccount, reviewTool, submitTool, type Role } from "@/lib/local-market";
import { currentActor } from "@/lib/local-session";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const money = (text: string) => /^\d{1,6}(\.\d{1,2})?$/.test(text) ? Math.round(Number(text) * 100) : 0;
const toAccount = (ok: boolean) => redirect(`/account?result=${ok ? "saved" : "invalid"}`);

async function active(role: Role) {
  const actor = await currentActor();
  if (!actor) redirect("/auth/login");
  if (actor.role !== role || actor.status !== "active") return toAccount(false);
  return actor;
}

export async function submitListing(form: FormData) {
  const actor = await active("owner");
  const name = value(form, "name");
  const description = value(form, "description");
  const area = value(form, "area");
  const pickupDetails = value(form, "pickupDetails");
  const categoryId = value(form, "category");
  const vehicleRequirement = value(form, "vehicle");
  const dailyPriceAgorot = money(value(form, "price"));
  const image = value(form, "image");
  let imageUrl: string | undefined;
  if (image) {
    try {
      const url = new URL(image);
      if (url.protocol === "https:" && !url.username && !url.password && image.length <= 600) imageUrl = url.href;
    } catch { /* An invalid image URL is rejected below. */ }
  }
  if (name.length < 2 || name.length > 90 || description.length < 6 || description.length > 800 || !area || area.length > 80
    || !pickupDetails || pickupDetails.length > 180 || !dailyPriceAgorot || !DEFAULT_CATEGORIES.some(({ id }) => id === categoryId)
    || (vehicleRequirement !== "motorcycle" && vehicleRequirement !== "small-car" && vehicleRequirement !== "large-vehicle") || (image && !imageUrl)) {
    return toAccount(false);
  }
  return toAccount(submitTool(actor, { name, description, area, pickupDetails, categoryId, vehicleRequirement, dailyPriceAgorot, imageUrl }));
}

export async function moderateAccount(form: FormData) {
  await active("admin");
  const decision = value(form, "decision");
  return toAccount((decision === "approve" || decision === "reject") && reviewAccount(value(form, "id"), decision === "approve"));
}

export async function moderateListing(form: FormData) {
  await active("admin");
  const decision = value(form, "decision");
  return toAccount((decision === "approve" || decision === "reject") && reviewTool(value(form, "id"), decision === "approve", money(value(form, "fee"))));
}

export async function reserveListing(form: FormData) {
  const actor = await active("renter");
  const toolId = value(form, "id");
  const start = value(form, "start");
  const end = value(form, "end");
  const method = value(form, "method");
  const range = rentalRange(start, end, marketToday());
  const area = method === "delivery" ? value(form, "area") : "";
  const address = method === "delivery" ? value(form, "address") : "";
  const phone = method === "delivery" ? value(form, "phone") : "";
  if (!range || (method !== "pickup" && method !== "delivery")
    || (method === "delivery" && (!area || area.length > 80 || !address || address.length > 180 || !/^\+?[0-9٠-٩][0-9٠-٩ ()-]{6,19}$/.test(phone)))) {
    redirect(`/tools/${encodeURIComponent(toolId)}?error=invalid`);
  }
  if (!bookTool(actor, { toolId, start, end, days: range.days, method, area, address, phone })) {
    redirect(`/tools/${encodeURIComponent(toolId)}?${new URLSearchParams({ start, end, error: "unavailable" })}`);
  }
  redirect("/account?result=saved");
}

export async function ownerBookingAction(form: FormData) {
  const actor = await active("owner");
  const choice = value(form, "decision");
  return toAccount((choice === "accept" || choice === "reject" || choice === "pickup-completed") && decideBooking(actor.id, value(form, "id"), choice));
}

export async function cancelBookingAction(form: FormData) {
  const actor = await active("renter");
  return toAccount(cancelRequest(actor.id, value(form, "id")));
}

export async function courierBookingAction(form: FormData) {
  const actor = await active("delivery");
  const step = value(form, "decision");
  return toAccount((step === "claim" || step === "delivered" || step === "returned") && courierStep(actor, value(form, "id"), step));
}
