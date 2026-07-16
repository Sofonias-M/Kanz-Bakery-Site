import { Router } from "express";
import { createHash, createHmac } from "crypto";

const router = Router();

// Telebirr C2B payment integration
// Docs: https://developer.ethiotelecom.et/docs/GettingStarted
// The fabricAppId_API_Token secret contains: <appId>:<appSecret> or just the token
const TELEBIRR_APP_SECRET = process.env.fabricAppId_API_Token ?? "";
// Parse appId and appSecret from the token — format: "appId:appSecret" or single token
const [TELEBIRR_APP_ID, TELEBIRR_APP_SECRET_KEY] = TELEBIRR_APP_SECRET.includes(":")
  ? TELEBIRR_APP_SECRET.split(":")
  : [TELEBIRR_APP_SECRET, TELEBIRR_APP_SECRET];

const TELEBIRR_BASE_URL =
  process.env.TELEBIRR_BASE_URL ?? "https://196.188.120.3:38443/apiaccess/payment/v1";

// Build signed payload for Telebirr
function buildTelebirrPayload(params: Record<string, string | number>) {
  const nonce = Math.random().toString(36).substring(2, 18);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const sortedKeys = Object.keys(params).sort();
  const stringToSign = sortedKeys
    .map((k) => `${k}=${params[k as keyof typeof params]}`)
    .join("&") + `&nonce=${nonce}&timestamp=${timestamp}&key=${TELEBIRR_APP_SECRET_KEY}`;

  const sign = createHash("sha256").update(stringToSign).digest("hex").toUpperCase();

  return { ...params, nonce, timestamp, sign };
}

// POST /api/payments/telebirr/initiate
router.post("/payments/telebirr/initiate", async (req, res) => {
  try {
    const { orderId, amount, customerPhone, subject } = req.body as {
      orderId: string;
      amount: number;
      customerPhone: string;
      subject: string;
    };

    if (!orderId || !amount || !customerPhone) {
      res.status(400).json({ error: "orderId, amount, and customerPhone are required" });
      return;
    }

    const outTradeNo = `KANZ-${orderId}-${Date.now()}`;
    const notifyUrl = `${process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : "http://localhost:3000"}/api/payments/telebirr/callback`;
    const returnUrl = `${process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : "http://localhost:3000"}/`;

    const payload = buildTelebirrPayload({
      appid: TELEBIRR_APP_ID,
      outTradeNo,
      subject: subject ?? "Kanz Bakery Order",
      totalAmount: amount.toFixed(2),
      notifyUrl,
      returnUrl,
      timeoutExpress: "30",
      receiverMsisdn: customerPhone.replace(/^0/, "251"),
    });

    const response = await fetch(`${TELEBIRR_BASE_URL}/createOrder`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        appSecret: TELEBIRR_APP_SECRET_KEY,
      },
      body: JSON.stringify(payload),
      // @ts-expect-error - allow self-signed cert in dev
      ...(process.env.NODE_ENV !== "production" && {
        dispatcher: undefined,
      }),
    });

    const data = await response.json() as Record<string, unknown>;
    res.json({ success: true, outTradeNo, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment initiation failed";
    res.status(500).json({ error: message });
  }
});

// POST /api/payments/telebirr/callback — webhook from Telebirr
router.post("/payments/telebirr/callback", (req, res) => {
  const body = req.body as Record<string, unknown>;
  // Log the callback for verification
  console.log("[Telebirr callback]", JSON.stringify(body));
  // TODO: update order status based on body.outTradeNo and body.tradeStatus
  res.json({ code: "0", msg: "success" });
});

// GET /api/payments/telebirr/status/:outTradeNo
router.get("/payments/telebirr/status/:outTradeNo", async (req, res) => {
  try {
    const { outTradeNo } = req.params;
    const payload = buildTelebirrPayload({
      appid: TELEBIRR_APP_ID,
      outTradeNo,
    });

    const response = await fetch(`${TELEBIRR_BASE_URL}/queryOrder`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        appSecret: TELEBIRR_APP_SECRET_KEY,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json() as Record<string, unknown>;
    res.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Status check failed";
    res.status(500).json({ error: message });
  }
});

export default router;
