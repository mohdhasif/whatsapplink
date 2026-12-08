import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { parseUA } from "@/lib/ua";
import { makeRef, hashIp } from "@/lib/ref";

export const dynamic = "force-dynamic";

type LinkRow = {
  slug: string;
  phone: string;
  message: string;
  ref_prefix: string;
  active: boolean;
};

function waUrl(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = db();

  const { data: link, error: linkErr } = await supabase
    .from("links")
    .select("slug, phone, message, ref_prefix, active")
    .eq("slug", slug.toLowerCase())
    .maybeSingle<LinkRow>();

  if (linkErr) console.error("baca links gagal:", linkErr.message);
  if (!link || !link.active) {
    return new NextResponse("Link tidak dijumpai", { status: 404 });
  }

  const ua = req.headers.get("user-agent") || "";
  const { device, app, isBot } = parseUA(ua);
  const sp = req.nextUrl.searchParams;
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || null;
  const city = req.headers.get("x-vercel-ip-city");

  // Cuba sampai 3 kali kalau kod kebetulan sama (unique)
  let ref = makeRef(link.ref_prefix);
  for (let i = 0; i < 3; i++) {
    const { error } = await supabase.from("clicks").insert({
      ref,
      slug: link.slug,
      utm_source: sp.get("utm_source"),
      utm_medium: sp.get("utm_medium"),
      utm_campaign: sp.get("utm_campaign"),
      referrer: req.headers.get("referer"),
      user_agent: ua.slice(0, 500),
      device,
      app,
      country: req.headers.get("x-vercel-ip-country"),
      region: req.headers.get("x-vercel-ip-country-region"),
      city: city ? decodeURIComponent(city) : null,
      ip_hash: hashIp(ip),
      is_bot: isBot,
    });
    if (!error) break;
    if (error.code !== "23505") {
      console.error("insert click gagal:", error.message);
      break; // tetap redirect — jangan hilang pelanggan sebab database
    }
    ref = makeRef(link.ref_prefix);
  }

  const text = link.message.includes("{ref}")
    ? link.message.replaceAll("{ref}", ref)
    : `${link.message} (Kod: ${ref})`;

  const res = NextResponse.redirect(waUrl(link.phone, text), 302);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
