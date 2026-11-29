Secure order API deployment

GitHub Pages serves static files only. This Node.js API must run on a trusted HTTPS host such as Google Cloud Run or Render.



Create a Firebase service account. Store its JSON only in the hosting provider's secret/environment settings as FIREBASE_SERVICE_ACCOUNT_JSON. Never commit it.

Create Razorpay API keys. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET as server environment variables. The secret must never reach browser code.

Set ALLOWED_ORIGIN=https://mosquitonets-mys.github.io.

Set all environment values from .env.example in the host dashboard; do not commit .env.

Run npm install then npm start.

In the website, set window.RM_ORDER_API to your deployed HTTPS API origin before product-detail.js loads.

Configure WhatsApp Cloud API token and phone number ID. Create and get approval for a WhatsApp template order_confirmation with five body parameters: customer name, order number, product, amount and delivery estimate.


Payment sequence: browser submits product selection and customer data; server recalculates rates/discount; server creates Razorpay order and pending Firestore record; Razorpay checkout collects payment; server verifies HMAC signature and fetches captured payment; only then order is marked paid and saved to orders; WhatsApp template message is sent if configured.


Discount policy: >200 sq.ft = 12%; 150–200 = 10%; 100–149.99 = 8%; below 100 = 5%. Width under 24 inches is billed as 24 inches.
Rates: Velcro economic ₹60 and Saint-Gobain ₹70; aluminium regular black ₹200 / bright ₹220; woodgrain black ₹300 / bright ₹320; pleated single ₹470 / double ₹590 / woodgrain economic ₹380; single mesh door ₹360 / double ₹380 / foldable ₹400 per sq.ft. Sliding/openable remain quote-only until a selling rate is confirmed.


Before live production, add webhook signature verification, idempotency and reconciliation, rate limiting, request schema validation, audit logs, HTTPS enforcement, monitoring and secret rotation. Use Razorpay test mode before live mode.

