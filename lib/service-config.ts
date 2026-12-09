// Tashqi xizmatlar (hozircha bitta: Fabrizio tweet-boti) sozlamalari.
//
// ⚠️ DIQQAT — bu qiymatlar PUBLIC repoda turibdi, ataylab (env ishlatilmadi).
// Shuning uchun ular imkon qadar kuchsiz qilib loyihalangan:
//
//   • STATUS_SECRET faqat quyidagi ALLOWED ro'yxatidagi appId holatini ochadi.
//     Ro'yxatda yo'q appId uchun endpoint 404 qaytaradi — ya'ni bu kalit
//     boshqa mijozlar haqida hech narsa aytmaydi.
//
//   • HOOKS[].secret bilan qilinadigan yagona ish — xizmatga "holatingni
//     qayta tekshir" deyish. Turtki ichidagi ma'lumotga ishonilmaydi, xizmat
//     haqiqatni baribir status endpointidan o'qiydi. Ya'ni bu kalit bilan
//     hech narsani o'zgartirib bo'lmaydi.
//
// Baribir sir sifatida qaralsin: repo private bo'lsa yoki kalitlar
// aylantirilsa — shu faylni va bot serveridagi .env ni birga yangilang.

export const STATUS_SECRET = "a1ef50e91023e59539f3856e63f615770d3135cec73cedcc1c8585428cad455e";

// Status endpoint faqat shu appId'lar uchun javob beradi.
export const ALLOWED_APP_IDS: readonly string[] = ["21y40yQdBIs0T0BdmBfK"];

export interface ServiceHook {
  appId: string;
  url: string;
  secret: string;
}

export const HOOKS: readonly ServiceHook[] = [
  {
    appId: "21y40yQdBIs0T0BdmBfK",
    url: "https://tw2tg.212-47-73-194.sslip.io/billing",
    secret: "f2f99c19d04f0d63b978988f749b130b3a6ccc880b9a0e5ff7ba2153e1a16c02",
  },
];
