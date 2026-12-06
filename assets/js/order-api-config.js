/* Order API configuration.
 * Set RM_ORDER_API to the HTTPS URL where backend/server.js is deployed.
 * Example: "https://api.rajmarketingmysore.com"
 *
 * Leave empty string to disable online checkout (the product page will
 * fall back to a "call us" message instead of attempting a broken fetch).
 */
(function () {
  "use strict";
  const configured = "https://YOUR-DEPLOYED-ORDER-API.example.com";

  // Guard against shipping the placeholder to production.
  const isPlaceholder = /YOUR-DEPLOYED-ORDER-API/i.test(configured);
  window.RM_ORDER_API = isPlaceholder ? "" : configured.replace(/\/$/, "");

  if (isPlaceholder) {
    console.warn(
      "[RM] Order API is not configured. Online checkout is disabled. " +
      "Edit assets/js/order-api-config.js to enable Razorpay payments."
    );
  }
})();
