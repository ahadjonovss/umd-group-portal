// Tashqi xizmatlarga (masalan Fabrizio tweet-boti) "holating o'zgardi" turtkisi.
//
// Turtki ichida holat YUBORILMAYDI — faqat appId. Xizmat haqiqatni o'zi
// /api/service-status dan o'qiydi. Shunda soxta so'rov hech nimani o'zgartira
// olmaydi: eng yomoni bitta ortiqcha tekshiruvga sabab bo'ladi.
//
// Sozlash (env SERVICE_HOOKS, JSON):
//   [{"appId":"abc123","url":"https://tw2tg.../billing","secret":"..."}]

interface Hook {
  appId: string;
  url: string;
  secret: string;
}

function hooks(): Hook[] {
  const raw = process.env.SERVICE_HOOKS;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.error("[service-hook] SERVICE_HOOKS JSON emas — e'tiborsiz qoldirildi");
    return [];
  }
}

// To'lov oqimini hech qachon buzmaydi: xato bo'lsa faqat logga yozadi.
// Xizmat baribir sutkalik zaxira tekshiruvida o'zini tiklaydi.
export async function pingService(appId: string): Promise<void> {
  const targets = hooks().filter((h) => h.appId === appId && h.url);
  for (const h of targets) {
    try {
      const res = await fetch(h.url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${h.secret}`,
        },
        body: JSON.stringify({ appId }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) console.error(`[service-hook] ${h.url} -> ${res.status}`);
    } catch (e) {
      console.error(`[service-hook] ${h.url} yetib bormadi:`, e);
    }
  }
}
