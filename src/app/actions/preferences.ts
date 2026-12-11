"use server";

import { cookies } from "next/headers";
import { SITE_LANGUAGE_COOKIE, SITE_THEME_COOKIE } from "@/lib/site-language";

export async function saveSitePreference(formData: FormData) {
  const preference = formData.get("preference");
  const options = { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 } as const;

  if (preference === "ar" || preference === "en") {
    (await cookies()).set(SITE_LANGUAGE_COOKIE, preference, options);
  } else if (preference === "light" || preference === "dark") {
    (await cookies()).set(SITE_THEME_COOKIE, preference, options);
  }
}
