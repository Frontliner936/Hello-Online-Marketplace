import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
  const isExpertRoute = request.nextUrl.pathname.startsWith("/expert-dashboard");

  if (!url || !key) {
    if (isAdminRoute || isExpertRoute) {
      return NextResponse.redirect(new URL("/expert-login?error=auth_not_configured", request.url));
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  if ((isExpertRoute || isAdminRoute) && (error || !data?.claims)) {
    const destination = isAdminRoute ? "/expert-login?next=/admin" : "/expert-login";
    const redirect = NextResponse.redirect(new URL(destination, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  if (isExpertRoute || isAdminRoute) {
    const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : "";
    const expectedRole = isAdminRoute ? "admin" : "expert";
    const { data: roleRecord, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (!userId || roleError || roleRecord?.role !== expectedRole) {
      await supabase.auth.signOut();
      const destination = isAdminRoute ? "/expert-login?error=admin_required" : "/expert-login?error=expert_required";
      const redirect = NextResponse.redirect(new URL(destination, request.url));
      response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
      return redirect;
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/expert-dashboard/:path*",
    "/admin/:path*",
    "/auth/callback",
  ],
};
