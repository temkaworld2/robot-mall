import { z } from "zod";
import { getMamibotProduct, isPreorderEligibleProduct } from "@/lib/catalog-products";

export const runtime = "nodejs";

const requestSchema = z.object({
  productId: z.string().trim().min(1).max(80),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().max(160).or(z.literal("")),
  quantity: z.number().int().min(1).max(10),
  notes: z.string().trim().max(500),
  consent: z.literal(true),
  website: z.string().max(0),
  startedAt: z.number().int().positive(),
});

type Attempt = { count: number; resetAt: number };
const attempts = new Map<string, Attempt>();

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function allowAttempt(key: string, now: number) {
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (current.count >= 8) return false;
  current.count += 1;
  return true;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Хүчингүй хүсэлт." }, 403);

  const requestKey = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
  if (!allowAttempt(requestKey, Date.now())) return json({ error: "Хэт олон хүсэлт илгээсэн байна. Түр хүлээгээд дахин оролдоно уу." }, 429);

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return json({ error: "Хүсэлтийн мэдээлэл буруу байна." }, 400);
  }
  const parsed = requestSchema.safeParse(rawBody);
  if (!parsed.success) return json({ error: "Мэдээллээ шалгаад дахин оролдоно уу." }, 400);

  const product = getMamibotProduct(parsed.data.productId);
  if (!product || !isPreorderEligibleProduct(product)) return json({ error: "Энэ бүтээгдэхүүн урьдчилсан захиалгад хамрагдахгүй байна." }, 400);
  const phoneDigits = parsed.data.phone.replace(/\D/g, "");
  if (phoneDigits.length < 8 || phoneDigits.length > 15) return json({ error: "Утасны дугаараа зөв оруулна уу." }, 400);

  return json({
    error: "Урьдчилсан захиалгын байнгын хадгалалт тохируулагдаагүй байна. Хүсэлт хадгалагдаагүй.",
    requiredConfiguration: ["persistent pre-order database or compatible erxes record type", "business notification destination"],
  }, 503);
}
