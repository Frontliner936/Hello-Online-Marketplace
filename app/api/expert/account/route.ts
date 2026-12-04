import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient as createSessionClient } from "../../../../lib/supabase/server";

export const runtime = "nodejs";

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  const requestHost = (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))?.split(",")[0].trim();
  if (!origin || !requestHost) {
    return NextResponse.json({ error: "A same-origin request is required." }, { status: 403 });
  }
  try {
    if (new URL(origin).host !== requestHost) {
      return NextResponse.json({ error: "A same-origin request is required." }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "A valid request origin is required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Confirm account deletion by typing DELETE." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || (body as { confirmation?: unknown }).confirmation !== "DELETE") {
    return NextResponse.json({ error: "Type DELETE to confirm account deletion." }, { status: 400 });
  }

  let sessionClient;
  try {
    sessionClient = await createSessionClient();
  } catch {
    return NextResponse.json({ error: "Account services are not configured." }, { status: 503 });
  }
  const { data: { user }, error: authError } = await sessionClient.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Please sign in again before deleting your account." }, { status: 401 });
  }

  const { data: roleRecord, error: roleError } = await sessionClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError) {
    return NextResponse.json({ error: "We could not verify your expert account. Please contact KALO admin." }, { status: 500 });
  }
  if (roleRecord?.role !== "expert") {
    return NextResponse.json({ error: "Only an expert account can use this option." }, { status: 403 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Account deletion is not enabled yet. KALO admin must configure the server-only Supabase service-role key." }, { status: 503 });
  }

  const adminClient = createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Expert account deletion failed:", deleteError.message);
    return NextResponse.json({ error: "We could not delete this account. Please contact KALO admin." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
