import { redirect } from "next/navigation";
import AdminDashboard from "./AdminDashboard";
import type { AdminExpert, AdminFeedback } from "./types";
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

  const [expertsResult, feedbackResult] = await Promise.all([
    supabase.rpc("get_admin_expert_directory"),
    supabase.rpc("get_admin_expert_feedback"),
  ]);
  const experts = Array.isArray(expertsResult.data) ? expertsResult.data as unknown as AdminExpert[] : [];
  const feedback = Array.isArray(feedbackResult.data) ? feedbackResult.data as unknown as AdminFeedback[] : [];
  const dataError = [expertsResult.error?.message, feedbackResult.error?.message].filter(Boolean).join(" · ");

  return <AdminDashboard adminEmail={user.email ?? "Administrator"} experts={experts} feedback={feedback} dataError={dataError} />;
}
