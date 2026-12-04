import { redirect } from "next/navigation";
import AdminDashboard from "./AdminDashboard";
import { createClient } from "../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/expert-login?error=auth_not_configured");
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    redirect("/expert-login?next=/admin");
  }

  const { data: roleRecord, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || roleRecord?.role !== "admin") {
    redirect("/expert-login?error=admin_required");
  }

  return <AdminDashboard adminEmail={user.email ?? "Administrator"} />;
}
