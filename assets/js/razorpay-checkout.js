/* Reusable Razorpay helper.
 * Use this if you need payment on a page other than product.html.
 * On product.html, the inline flow in product-detail.js is used instead.
 *
 * Requires:
 *   window.RM_ORDER_API — base URL of backend/server.js
 *   Razorpay checkout script loaded
 */
(function () {
  "use strict";

  function setStatus(text) {
    const el = document.querySelector("#paymentStatus");
    if (el) el.textContent = text;
  }

  async function startRazorpayPayment({
    amountPaise,
    customerName = "",
    customerEmail = "",
    customerPhone = "",
    description = "Mosquito net order payment",
    notes = {}
  } = {}) {
    const api = (window.RM_ORDER_API || "").replace(/\/$/, "");

    if (!api) {
      setStatus("Payment service is not configured. Please call 9483037385.");
      return;
    }
    if (!Number.isInteger(amountPaise) || amountPaise < 100) {
      setStatus("Invalid payment amount.");
      return;
    }
    if (!window.Razorpay) {
      setStatus("Razorpay checkout failed to load. Please refresh and try again.");
      return;
    }

    setStatus("Creating secure payment…");

    try {
      const res = await fetch(`${api}/api/orders/create-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountPaise, currency: "INR", customerName, customerEmail, customerPhone, notes })
      });
      if (!res.ok) throw new Error("Could not create payment order.");
      const order = await res.json();
      if (!order.keyId || !order.razorpayOrderId) throw new Error("Payment order response incomplete.");

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Raj Marketing Mysore",
        description,
        order_id: order.razorpayOrderId,
        prefill: { name: customerName, email: customerEmail, contact: customerPhone },
        notes: { orderReference: order.orderReference, ...notes },
        theme: { color: "#0b2852" },
        handler: async (result) => {
          setStatus("Payment received. Verifying…");
          try {
            const vr = await fetch(`${api}/api/orders/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderReference: order.orderReference,
                razorpay_order_id: result.razorpay_order_id,
                razorpay_payment_id: result.razorpay_payment_id,
                razorpay_signature: result.razorpay_signature
              })
            });
            const verified = await vr.json();
            if (!vr.ok || !verified.success) throw new Error(verified.message || "Verification failed.");
            setStatus(`Payment verified. Order ${verified.orderNumber || ""} recorded.`);
            return verified;
          } catch (err) {
            setStatus(`Verification pending. Save payment ID ${result.razorpay_payment_id}.`);
            console.error(err);
            throw err;
          }
        },
        modal: { ondismiss: () => setStatus("Payment window closed.") }
      });

      checkout.on("payment.failed", (event) => {
        setStatus(event.error?.description || "Payment failed. Please try again.");
      });

      checkout.open();
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Unable to start payment.");
    }
  }

  window.startRazorpayPayment = startRazorpayPayment;
})();
