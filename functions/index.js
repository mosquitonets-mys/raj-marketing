const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const Razorpay = require("razorpay");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();
const RAZORPAY_KEY_ID = defineSecret("RAZORPAY_KEY_ID");
const RAZORPAY_KEY_SECRET = defineSecret("RAZORPAY_KEY_SECRET");

exports.createRazorpayOrder = onRequest(
  { cors: true, secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (req, res) => {
    if (req.method !== "POST")
      return res.status(405).json({ error: "Method not allowed" });
    try {
      const { amountPaise, currency = "INR" } = req.body || {};
      if (
        !Number.isInteger(amountPaise) ||
        amountPaise < 100 ||
        amountPaise > 50000000 ||
        currency !== "INR"
      ) {
        return res.status(400).json({ error: "Invalid amount or currency" });
      }
      const razorpay = new Razorpay({
        key_id: RAZORPAY_KEY_ID.value(),
        key_secret: RAZORPAY_KEY_SECRET.value(),
      });
      const order = await razorpay.orders.create({
        amount: amountPaise,
        currency,
        receipt: `rm_${Date.now()}`,
        notes: { business: "Raj Marketing Mysore" },
      });
      return res
        .status(200)
        .json({ id: order.id, amount: order.amount, currency: order.currency });
    } catch (error) {
      console.error("Razorpay order creation failed", error);
      return res.status(500).json({ error: "Unable to create payment order" });
    }
  }
);

exports.verifyRazorpayPayment = onRequest(
  { cors: true, secrets: [RAZORPAY_KEY_SECRET] },
  async (req, res) => {
    if (req.method !== "POST")
      return res.status(405).json({ error: "Method not allowed" });
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
        req.body || {};
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res
          .status(400)
          .json({ verified: false, error: "Missing payment fields" });
      }
      const expected = crypto
        .createHmac("sha256", RAZORPAY_KEY_SECRET.value())
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
      const valid = crypto.timingSafeEqual(
        Buffer.from(expected),
        Buffer.from(String(razorpay_signature))
      );
      if (!valid) return res.status(400).json({ verified: false });
      await db.collection("paymentVerifications").doc(razorpay_payment_id).set({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        verified: true,
        verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return res.status(200).json({ verified: true });
    } catch (error) {
      console.error("Razorpay verification failed", error);
      return res
        .status(500)
        .json({ verified: false, error: "Verification failed" });
    }
  }
);
