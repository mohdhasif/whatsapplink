# whatsapplink

Link WhatsApp yang boleh dijejak. Setiap klik direkod (sumber, masa, device, lokasi kasar) dan diberi **kod rujukan** yang masuk dalam mesej WhatsApp. Bila pelanggan chat, padankan kod dengan klik dalam `/dashboard`.

```
domain.com/tt  →  rekod klik + kod TT-8F3K  →  wa.me/60163260167?text=...(Kod: TT-8F3K)
```

> Nombor telefon TIDAK boleh didapati daripada klik. Nombor hanya muncul bila pelanggan hantar mesej WhatsApp.

## Setup (sekali sahaja)

### 1. Supabase
1. Daftar di https://supabase.com → **New project** (region: Singapore).
2. **SQL Editor** → tampal isi `supabase/schema.sql` → **Run**.
3. **Project Settings → API**: salin **Project URL** dan **service_role key** (RAHSIA).

### 2. GitHub
Upload semua fail dalam folder ini ke repo `mohdhasif/whatsapplink` (GitHub → Add file → Upload files, atau GitHub Desktop). Fail `.env` jangan di-upload.

### 3. Vercel
1. https://vercel.com → login guna GitHub → **Add New → Project** → pilih `whatsapplink`.
2. **Environment Variables** (rujuk `.env.example`):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `IP_SALT` (teks rawak panjang)
   - `DASHBOARD_USER`, `DASHBOARD_PASSWORD`
3. **Deploy**. Dapat link macam `whatsapplink.vercel.app`.
4. (Pilihan) **Settings → Domains** → sambung domain pendek sendiri.

## Guna

| Letak di | Link |
|---|---|
| Bio / caption TikTok | `https://DOMAIN/tt` |
| Facebook | `https://DOMAIN/fb` |
| Threads | `https://DOMAIN/th` |
| Status WhatsApp | `https://DOMAIN/wa` |

Nak asingkan kempen? Tambah `?utm_campaign=bajet-ketat` hujung link.

Link baru / tukar mesej / tukar nombor: Supabase → **Table Editor → links**. Mesej guna `{ref}` untuk letak kod.

## Dashboard
`https://DOMAIN/dashboard` (login guna DASHBOARD_USER / DASHBOARD_PASSWORD)
- Jumlah klik setiap link + berapa yang dipadankan jadi chat
- Cari kod
- **Padankan chat**: masukkan kod dari mesej + nombor pelanggan + nota

## Nota
- Klik daripada bot / link preview (Facebook, WhatsApp preview) ditanda `bot` dan diasingkan.
- IP disimpan dalam bentuk hash sahaja. Simpan data minimum (PDPA).
- Kalau database gagal, pelanggan tetap dibawa ke WhatsApp.
