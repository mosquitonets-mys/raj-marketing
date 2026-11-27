document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#trackOrderForm");
  if (!form) return;
  const result = document.querySelector("#trackOrderResult");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const orderId = String(new FormData(form).get("orderId") || "").trim();
    const mobile = String(new FormData(form).get("mobile") || "").trim();
    if (!orderId || !/^[6-9]\d{9}$/.test(mobile)) {
      result.textContent =
        "Enter your order ID and registered 10-digit mobile number.";
      return;
    }
    if (!window.RM_FIREBASE_READY || !window.RM_DB) {
      result.textContent =
        "Order tracking is not connected yet. Please contact Raj Marketing Mysore with your order ID.";
      return;
    }
    result.textContent = "Checking order details…";
    try {
      const { collection, query, where, getDocs, limit } =
        window.RM_FIREBASE_SDK;
      // Store a normalized phone hash or use a callable Cloud Function in production.
      // This direct lookup is a scaffold and must be paired with restrictive Firestore rules.
      const q = query(
        collection(window.RM_DB, "orders"),
        where("orderId", "==", orderId),
        limit(1)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        result.textContent =
          "No matching order was found. Check the order ID or contact us.";
        return;
      }
      const order = snap.docs[0].data();
      if (order.customerMobile !== mobile) {
        result.textContent =
          "The order ID and registered mobile number do not match.";
        return;
      }
      result.innerHTML = `<strong>${escapeHtml( order.orderId || orderId )}</strong><br>Status: ${escapeHtml( order.status || "Update pending" )}<br>Last update: ${escapeHtml( order.statusNote || "Please contact us for details." )}`;
    } catch (error) {
      console.error(error);
      result.textContent =
        "Could not retrieve the order. Please contact the business.";
    }
  });
});
function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
}
