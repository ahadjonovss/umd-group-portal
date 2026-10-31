import "server-only";
import { adminDb, FieldValue } from "@/lib/firebase/admin";

// Markaziy bank (cbu.uz) dan USD kursini oladi (so'mda). 1 soat cache.
// cbu.uz javob bermasa — Firestore'dagi oxirgi ma'lum kursga qaytamiz.
// Aks holda kurs null bo'lib, to'lovlar 0 so'm bo'lib bazaga tushib qoladi.
const RATE_DOC = () => adminDb.collection("settings").doc("usdRate");

async function readCachedRate(): Promise<number | null> {
  try {
    const v = (await RATE_DOC().get()).get("rate");
    return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

async function writeCachedRate(rate: number): Promise<void> {
  try {
    await RATE_DOC().set({ rate, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch {
    // kesh yozilmasa ham kursni qaytaraveramiz
  }
}

export async function getUsdRate(): Promise<number | null> {
  try {
    const res = await fetch("https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/", {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const rate = parseFloat(data?.[0]?.Rate);
      if (Number.isFinite(rate) && rate > 0) {
        await writeCachedRate(rate);
        return rate;
      }
    }
  } catch {
    // pastda keshga tushamiz
  }

  const cached = await readCachedRate();
  if (cached == null) console.error("[getUsdRate] cbu.uz ham, kesh ham mavjud emas");
  return cached;
}
