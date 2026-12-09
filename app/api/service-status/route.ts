// Tashqi xizmat (masalan Fabrizio tweet-boti) o'zining to'lov holatini shu yerdan so'raydi.
// Faqat o'qiydi — hech narsani o'zgartirmaydi.
//
// GET /api/service-status?app=<appId>
//   Authorization: Bearer <CRON_SECRET>   yoki   &secret=<APPROVE_SECRET>
//
// Javob: { ok, appId, paid, status, nextChargeAt, checkedAt }
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { fullyPaid } from "@/lib/payment-state";
import type { RecurringStatus } from "@/lib/billing";
import { STATUS_SECRET, ALLOWED_APP_IDS } from "@/lib/service-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(req: NextRequest): boolean {
  const auth = req.headers.get("authorization") || "";
  // Shu endpoint uchun alohida kalit — cron kaliti bilan aralashmasin,
  // biri sizib ketsa ikkinchisi ta'sirlanmasin.
  // Kalit kodda (service-config.ts), env bo'lsa u ustun turadi.
  const own = process.env.SERVICE_STATUS_SECRET || STATUS_SECRET;
  if (own && auth === `Bearer ${own}`) return true;
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && auth === `Bearer ${cronSecret}`) return true;
  const q = req.nextUrl.searchParams.get("secret");
  if (q && process.env.APPROVE_SECRET && q === process.env.APPROVE_SECRET) return true;
  return false;
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const appId = req.nextUrl.searchParams.get("app");
  if (!appId) {
    return NextResponse.json({ ok: false, error: "app parametri yo'q" }, { status: 400 });
  }

  // Ro'yxatda yo'q appId uchun hech narsa aytmaymiz. Kalit kodda turgani
  // uchun bu muhim: sizib ketgan kalit boshqa mijozlarni ochmasin.
  // "Topilmadi" deb javob beramiz — ro'yxat borligi ham bilinmasin.
  if (!ALLOWED_APP_IDS.includes(appId)) {
    return NextResponse.json({ ok: false, error: "topilmadi" }, { status: 404 });
  }

  const snap = await adminDb.collection("apps").doc(appId).get();
  if (!snap.exists) {
    return NextResponse.json({ ok: false, error: "topilmadi" }, { status: 404 });
  }

  const rec = snap.get("billing")?.recurring as
    | { active?: boolean; status?: RecurringStatus; nextChargeAt?: { toDate(): Date } }
    | undefined;

  // Takrorlanuvchi reja bo'lsa — status yetarli: grace muddati recurring-billing cron
  // ichida hisoblangan, past_due faqat grace tugagandan keyin qo'yiladi.
  // Reja bo'lmasa — bir martalik to'lov qismlariga qaraymiz.
  const paid = rec
    ? rec.active === true && rec.status === "active"
    : fullyPaid(snap.get("payment"));

  return NextResponse.json(
    {
      ok: true,
      appId,
      paid,
      status: rec?.status ?? (paid ? "paid" : "unpaid"),
      nextChargeAt: rec?.nextChargeAt?.toDate?.()?.toISOString() ?? null,
      checkedAt: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
