-- Jalankan dalam Supabase > SQL Editor

create table if not exists links (
  slug        text primary key,              -- cth: tt  → domain.com/tt
  phone       text not null,                 -- format antarabangsa tanpa +, cth 60163260167
  message     text not null,                 -- {ref} akan diganti dengan kod
  ref_prefix  text not null,                 -- cth TT → kod TT-8F3K
  campaign    text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists clicks (
  id            bigint generated always as identity primary key,
  ref           text not null unique,
  slug          text not null references links(slug) on update cascade,
  created_at    timestamptz not null default now(),
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  referrer      text,
  user_agent    text,
  device        text,
  app           text,
  country       text,
  region        text,
  city          text,
  ip_hash       text,          -- IP di-hash, bukan IP sebenar
  is_bot        boolean not null default false,
  lead_phone    text,          -- diisi bila Cik Na padankan chat
  lead_note     text,
  matched_at    timestamptz
);

create index if not exists clicks_created_idx on clicks (created_at desc);
create index if not exists clicks_slug_idx on clicks (slug, created_at desc);

-- Tutup akses awam. App guna service role key (server sahaja), jadi tak perlu policy.
alter table links  enable row level security;
alter table clicks enable row level security;

-- Link permulaan (boleh ubah dalam Table Editor)
insert into links (slug, phone, message, ref_prefix, campaign) values
  ('tt', '60163260167', 'Assalamualaikum Cik Na, saya nak quotation insurans / road tax. (Kod: {ref})', 'TT', 'TikTok'),
  ('fb', '60163260167', 'Assalamualaikum Cik Na, saya nak quotation insurans / road tax. (Kod: {ref})', 'FB', 'Facebook'),
  ('th', '60163260167', 'Assalamualaikum Cik Na, saya nak quotation insurans / road tax. (Kod: {ref})', 'TH', 'Threads'),
  ('wa', '60163260167', 'Assalamualaikum Cik Na, saya nak quotation insurans / road tax. (Kod: {ref})', 'WA', 'WhatsApp Status')
on conflict (slug) do nothing;
