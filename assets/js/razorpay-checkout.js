// Secure Razorpay flow: backend must create the order and verify the signature.
// Never place Razorpay Key Secret in frontend JavaScript.
async function startRazorpayPayment({ amountPaise, customerName, customerEmail, customerPhone, }) {
  const status = document.querySelector("#paymentStatus");
  if (status) status.textContent = "Payment service is not configured.";
  const endpoint = window.RM_CONFIG?.payments?.createOrderEndpoint;
  const keyId = window.RM_CONFIG?.payments?.razorpayKeyId;
  if (!endpoint || !keyId) {
    if (status)
      status.textContent =
        "Razorpay is not configured. Contact the business to arrange payment.";
    return;
  }
  if (!Number.isInteger(amountPaise) || amountPaise < 100) {
    if (status) status.textContent = "Invalid payment amount.";
    return;
  }
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amountPaise,
        currency: "INR",
        customerName,
        customerEmail,
        customerPhone,
      }),
    });
    if (!response.ok) throw new Error("Could not create payment order.");
    const order = await response.json();
    if (!order.id) throw new Error("Payment order ID missing.");
    const options = {
      key: keyId,
      amount: order.amount,
      currency: order.currency || "INR",
      name: "Raj Marketing Mysore",
      description: "Mosquito net order payment",
      order_id: order.id,
      prefill: {
        name: customerName || "",
        email: customerEmail || "",
        contact: customerPhone || "",
      },
      handler: async function (result) {
        const verifyResponse = await fetch(
          window.RM_CONFIG.payments.verifyEndpoint,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result),
          }
        );
        const verified = await verifyResponse.json();
        if (!verifyResponse.ok || !verified.verified)
          throw new Error("Payment verification failed.");
        if (status)
          status.textContent =
            "Payment verified. Your order will be updated after confirmation.";
      },
      theme: { color: "#0b2852" },
    };
    if (!window.Razorpay)
      throw new Error("Razorpay checkout script is not loaded.");
    const checkout = new window.Razorpay(options);
    checkout.on("payment.failed", (event) => {
      if (status)
        status.textContent =
          event.error?.description || "Payment failed. Please try again.";
    });
    checkout.open();
  } catch (error) {
    console.error(error);
    if (status)
      status.textContent = error.message || "Unable to start payment.";
  }
}
window.startRazorpayPayment = startRazorpayPayment;
