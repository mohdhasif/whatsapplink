// Kenal pasti device, app (in-app browser) dan bot daripada User-Agent.
export function parseUA(ua: string) {
  const u = ua.toLowerCase();

  let device = "lain";
  if (/iphone|ipod/.test(u)) device = "iPhone";
  else if (/ipad/.test(u)) device = "iPad";
  else if (/android/.test(u)) device = /mobile/.test(u) ? "Android" : "Android tablet";
  else if (/windows/.test(u)) device = "Windows";
  else if (/macintosh|mac os x/.test(u)) device = "Mac";

  let app = "browser";
  if (/musical_ly|bytedancewebview|tiktok|trill/.test(u)) app = "TikTok";
  else if (/barcelona/.test(u)) app = "Threads";
  else if (/instagram/.test(u)) app = "Instagram";
  else if (/fban|fbav|fb_iab|fbios/.test(u)) app = "Facebook";
  else if (/whatsapp/.test(u)) app = "WhatsApp";
  else if (/telegram/.test(u)) app = "Telegram";

  // Crawler/preview (link preview, prefetch) — direkod tapi diasingkan dalam statistik
  const isBot =
    ua.trim() === "" ||
    /bot|crawler|spider|facebookexternalhit|facebot|whatsapp\/|telegrambot|bytespider|preview|headless|curl|wget|python-requests/.test(u);

  return { device, app, isBot };
}
