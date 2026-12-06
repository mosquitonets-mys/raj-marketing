(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const money = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

  $("lookupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ref = String($("orderRef").value || "").trim();
    const phone = String($("orderPhone").value || "").trim();
    const api = (window.RM_ORDER_API || "").replace(/\/$/, "");

    if (!ref) return ($("lookupStatus").textContent = "Enter your order number.");
    if (!/^[6-9]\d{9}$/.test(phone)) return ($("lookupStatus").textContent = "Enter a valid 10-digit mobile number.");
    if (!api) return ($("lookupStatus").textContent = "Order lookup is not configured. Please call 9483037385.");

    const btn = $("lookupBtn");
    btn.disabled = true;
    btn.textContent = "Looking up…";
    $("lookupStatus").textContent = "";

    try {
      const res = await fetch(`${api}/api/orders/track?ref=${encodeURIComponent(ref)}&phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Order not found.");

      $("orderTitle").textContent = `Order ${data.orderNumber || ref}`;
      const rows = [
        ["Status", data.status || "—"],
        ["Product", data.productName || "—"],
        ["Amount paid", data.amount != null ? money(data.amount / 100) : "—"],
        ["Delivery city", data.deliveryCity || "—"],
        ["Placed on", data.createdAt ? new Date(data.createdAt).toLocaleString("en-IN") : "—"]
      ];
      $("orderRows").innerHTML = rows
        .map(
          ([k, v]) =>
            `<div class="order-row"><span>${k}</span><strong>${v}</strong></div>`
        )
        .join("");
      $("orderResult").hidden = false;
      $("lookupStatus").textContent = "";
    } catch (err) {
      $("orderResult").hidden = true;
      $("lookupStatus").textContent = err.message || "Unable to look up order.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Track order";
    }
  });
})();
