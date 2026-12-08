import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Semakan setup — TIDAK dedahkan nilai key, cuma jenis key + status query
function keyType(key: string | undefined) {
  if (!key) return "tiada";
  const k = key.trim();
  if (k !== key) return "ada ruang kosong di depan/belakang";
  if (k.startsWith("sb_secret_")) return "secret (betul)";
  if (k.startsWith("sb_publishable_")) return "publishable (SALAH - guna secret/service_role)";
  const parts = k.split(".");
  if (parts.length === 3) {
    try {
      const role = JSON.parse(Buffer.from(parts[1], "base64url").toString()).role;
      return role === "service_role" ? "service_role JWT (betul)" : `JWT role=${role} (SALAH - guna service_role)`;
    } catch {
      return "JWT tak sah";
    }
  }
  return "format tak dikenali";
}

export async function GET() {
  const out: Record<string, unknown> = {
    supabase_url: process.env.SUPABASE_URL ? "ada" : "tiada",
    service_key: keyType(process.env.SUPABASE_SERVICE_ROLE_KEY),
    ip_salt: process.env.IP_SALT ? "ada" : "tiada",
    dashboard_password: process.env.DASHBOARD_PASSWORD ? "ada" : "tiada",
  };
  try {
    const { data, error } = await db().from("links").select("slug");
    out.links = error ? `ralat: ${error.message}` : (data || []).map((r) => r.slug);
  } catch (e) {
    out.links = `ralat: ${(e as Error).message}`;
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}
