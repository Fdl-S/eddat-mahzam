
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type AppRole = "admin" | "owner" | "delivery_provider";

export async function requireActiveRole(role: AppRole) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login?error=required");
  }

  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", role)
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    redirect("/explore?error=authorization");
  }

  if (!data) {
    redirect("/explore?error=forbidden");
  }

  return user;
}
