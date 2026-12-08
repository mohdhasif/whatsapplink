import { db } from "@/lib/supabase";
import { matchLead } from "./actions";

export const dynamic = "force-dynamic";

type Click = {
  ref: string;
  slug: string;
  created_at: string;
  device: string | null;
  app: string | null;
  region: string | null;
  city: string | null;
  utm_campaign: string | null;
  is_bot: boolean;
  lead_phone: string | null;
  lead_note: string | null;
  matched_at: string | null;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("ms-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "short", timeStyle: "short" });

const cell: React.CSSProperties = { padding: "6px 8px", borderBottom: "1px solid #e5e7eb", textAlign: "left", whiteSpace: "nowrap" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ q?: string; days?: string }> }) {
  const { q = "", days = "30" } = await searchParams;
  const nDays = Math.min(Math.max(parseInt(days) || 30, 1), 365);
  const since = new Date(Date.now() - nDays * 864e5).toISOString();
  const supabase = db();

  const { data: all } = await supabase
    .from("clicks")
    .select("slug, is_bot, matched_at")
    .gte("created_at", since)
    .limit(10000);

  const stats = new Map<string, { klik: number; bot: number; chat: number }>();
  for (const c of all || []) {
    const s = stats.get(c.slug) || { klik: 0, bot: 0, chat: 0 };
    if (c.is_bot) s.bot++;
    else s.klik++;
    if (c.matched_at) s.chat++;
    stats.set(c.slug, s);
  }

  let list = supabase
    .from("clicks")
    .select("ref, slug, created_at, device, app, region, city, utm_campaign, is_bot, lead_phone, lead_note, matched_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (q.trim()) list = list.ilike("ref", `%${q.trim()}%`);
  else list = list.gte("created_at", since).eq("is_bot", false);
  const { data: clicks } = await list.returns<Click[]>();

  return (
    <main style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22 }}>Klik WhatsApp — {nDays} hari</h1>

      <section style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "12px 0" }}>
        {[...stats.entries()].map(([slug, s]) => (
          <div key={slug} style={{ background: "#fff", borderRadius: 8, padding: 12, minWidth: 150, boxShadow: "0 1px 2px #0001" }}>
            <div style={{ fontWeight: 600 }}>/{slug}</div>
            <div>{s.klik} klik</div>
            <div>{s.chat} dipadankan ({s.klik ? Math.round((s.chat / s.klik) * 100) : 0}%)</div>
            <div style={{ color: "#888", fontSize: 12 }}>{s.bot} bot/preview</div>
          </div>
        ))}
        {stats.size === 0 && <p>Belum ada klik.</p>}
      </section>

      <section style={{ background: "#fff", borderRadius: 8, padding: 12, margin: "12px 0" }}>
        <h2 style={{ fontSize: 16, marginTop: 0 }}>Padankan chat</h2>
        <form action={matchLead} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input name="ref" placeholder="Kod (cth TT-8F3K)" required style={{ padding: 6 }} />
          <input name="phone" placeholder="No. telefon pelanggan" style={{ padding: 6 }} />
          <input name="note" placeholder="Nota (cth: kereta, nak 6 ansuran)" style={{ padding: 6, flex: 1, minWidth: 180 }} />
          <button type="submit" style={{ padding: "6px 12px" }}>Simpan</button>
        </form>
      </section>

      <form style={{ display: "flex", gap: 8, margin: "12px 0" }}>
        <input name="q" defaultValue={q} placeholder="Cari kod…" style={{ padding: 6 }} />
        <select name="days" defaultValue={String(nDays)} style={{ padding: 6 }}>
          {[1, 7, 30, 90, 365].map((d) => (
            <option key={d} value={d}>{d} hari</option>
          ))}
        </select>
        <button type="submit">Tapis</button>
      </form>

      <div style={{ overflowX: "auto", background: "#fff", borderRadius: 8 }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
          <thead>
            <tr>
              {["Masa", "Kod", "Link", "App", "Device", "Lokasi", "Kempen", "Pelanggan", "Nota"].map((h) => (
                <th key={h} style={{ ...cell, background: "#f3f4f6" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(clicks || []).map((c) => (
              <tr key={c.ref} style={{ background: c.matched_at ? "#ecfdf5" : undefined }}>
                <td style={cell}>{fmt(c.created_at)}</td>
                <td style={{ ...cell, fontFamily: "monospace" }}>{c.ref}</td>
                <td style={cell}>/{c.slug}</td>
                <td style={cell}>{c.app}{c.is_bot ? " (bot)" : ""}</td>
                <td style={cell}>{c.device}</td>
                <td style={cell}>{[c.city, c.region].filter(Boolean).join(", ")}</td>
                <td style={cell}>{c.utm_campaign}</td>
                <td style={cell}>{c.lead_phone}</td>
                <td style={cell}>{c.lead_note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
