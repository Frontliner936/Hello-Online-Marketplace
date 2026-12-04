import type { Metadata } from "next";
import { getSupabase, supabaseKey, supabaseUrl } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Connection status | HELLO ONLINE MARKETPLACE", robots: { index: false } };

type Check = { label: string; ok: boolean; detail: string };

async function runChecks(): Promise<Check[]> {
  const checks: Check[] = [
    {
      label: "Project URL is set",
      ok: Boolean(supabaseUrl),
      detail: supabaseUrl ? supabaseUrl.replace(/^https?:\/\//, "") : "Add NEXT_PUBLIC_SUPABASE_URL to your environment variables.",
    },
    {
      label: "Public API key is set",
      ok: Boolean(supabaseKey),
      detail: supabaseKey ? `Key ending in …${supabaseKey.slice(-6)}` : "Add NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment variables.",
    },
  ];
  const supabase = getSupabase();
  if (!supabase) return checks;

  // 1. Can we reach Supabase, and does it accept the key?
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/health`, { headers: { apikey: supabaseKey }, cache: "no-store" });
    checks.push({
      label: "Supabase accepts the URL and key",
      ok: res.ok,
      detail: res.ok ? "Supabase responded." : `Supabase answered with HTTP ${res.status}. Check that the key belongs to this project.`,
    });
    if (!res.ok) return checks;
  } catch (error) {
    checks.push({ label: "Supabase accepts the URL and key", ok: false, detail: `Could not reach Supabase: ${(error as Error).message}. Check the project URL.` });
    return checks;
  }

  // 2. Can we query the database? A missing table still proves the database answered.
  const { count, error } = await supabase.from("services").select("*", { count: "exact", head: true });
  if (!error) {
    checks.push({ label: "Database query works", ok: true, detail: `Found a services table with ${count ?? 0} rows.` });
  } else if (error.code === "PGRST205" || error.code === "42P01") {
    checks.push({ label: "Database query works", ok: true, detail: "The database answered. There is no services table yet, which is expected at this stage." });
  } else {
    checks.push({ label: "Database query works", ok: false, detail: `${error.message}${error.code ? ` (code ${error.code})` : ""}` });
  }
  return checks;
}

export default async function StatusPage() {
  const checks = await runChecks();
  const connected = checks.length === 4 && checks.every((check) => check.ok);

  return (
    <main className="status-page">
      <a className="status-back" href="/">Back to the marketplace</a>
      <h1>{connected ? "Connected to Supabase" : "Not connected to Supabase yet"}</h1>
      <p className="status-lede">
        {connected
          ? "The site reached your Supabase project and the database answered."
          : "Fix the first failing check below, then reload this page."}
      </p>
      <ul className="status-list">
        {checks.map((check) => (
          <li key={check.label} className={check.ok ? "ok" : "fail"}>
            <span className="status-mark" aria-hidden="true">{check.ok ? "✓" : "✕"}</span>
            <div>
              <strong>{check.label}</strong>
              <p>{check.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="status-note">Checked {new Date().toUTCString()}. This page never shows your full key.</p>
    </main>
  );
}
