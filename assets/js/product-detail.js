(() => {
  "use strict";

  const API_BASE = (window.RM_ORDER_API || "").replace(/\/$/, "");
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || "velcro";
  const product = window.RM_PRODUCT_DETAILS?.[id];

  const money = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

  const base = String(window.RM_CONFIG?.basePath || "").replace(/\/$/, "");
  const asset = (p) => `${base}/${String(p || "").replace(/^\/+/, "")}`;

  // Volume discount by total area (sq.ft.)
  const discountRate = (a) => (a > 200 ? 0.12 : a >= 150 ? 0.10 : a >= 100 ? 0.08 : 0.05);

  let variant = null;
  let calc = null;
  let currentImage = 0;
  let images = [];

  /* ---------- helpers ---------- */
  function fill(sel, items, valueFn, labelFn) {
    if (!sel) return;
    sel.replaceChildren();
    items.forEach((x) => {
      const o = document.createElement("option");
      o.value = valueFn(x);
      o.textContent = labelFn(x);
      sel.append(o);
    });
  }

  function rate() {
    const meshId = $("meshSelect")?.value;
    if (variant?.rates) return variant.rates[meshId] ?? null;
    if (variant?.rateKey === "mesh") {
      return product.meshes.find((x) => x.id === meshId)?.rate ?? null;
    }
    return variant?.rate ?? null;
  }

  /* ---------- gallery ---------- */
  function gallery() {
    images = (product.images || []).slice(0, 4);
    const thumbs = $("galleryThumbs");
    if (!thumbs) return;

    function show(n) {
      if (!images.length) return;
      currentImage = (n + images.length) % images.length;
      const im = $("mainProductImage");
      im.src = asset(images[currentImage]);
      im.alt = (product.imageAlts?.[currentImage]) || `${product.title} image ${currentImage + 1}`;
      im.onerror = () => { im.onerror = null; im.src = asset("assets/images/product-placeholder.svg"); };
      const counter = $("galleryCount");
      if (counter) counter.textContent = `${currentImage + 1} / ${images.length}`;
      [...thumbs.children].forEach((b, i) => b.classList.toggle("active", i === currentImage));
    }

    thumbs.replaceChildren();
    images.forEach((src, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gallery-thumb";
      b.setAttribute("aria-label", `View image ${i + 1}`);
      const im = document.createElement("img");
      im.src = asset(src);
      im.alt = (product.imageAlts?.[i]) || `Product image ${i + 1}`;
      im.loading = "lazy";
      im.onerror = () => { im.onerror = null; im.src = asset("assets/images/product-placeholder.svg"); };
      b.append(im);
      b.onclick = () => show(i);
      thumbs.append(b);
    });

    const prev = $("gallery-prev");
    const next = $("gallery-next");
    if (prev) prev.onclick = () => show(currentImage - 1);
    if (next) next.onclick = () => show(currentImage + 1);
    show(0);
  }

  /* ---------- videos ---------- */
  function videos() {
    const box = $("productVideos");
    if (!box) return;
    box.replaceChildren();
    (product.videos || ["", ""]).slice(0, 2).forEach((url, i) => {
      const c = document.createElement("div");
      c.className = "video-card";
      if (url && /^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i.test(url)) {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = `▶ Watch product video ${i + 1}`;
        c.append(a);
      } else {
        c.innerHTML = `<span class="video-placeholder-icon" aria-hidden="true">▶</span>
          <span>Product video ${i + 1}<small>Video link to be added</small></span>`;
      }
      box.append(c);
    });
  }

  /* ---------- init ---------- */
  function init() {
    if (!product) {
      const root = $("productRoot");
      if (root) {
        root.innerHTML = `<section class="container section">
          <h1>Product not found</h1>
          <p class="muted">The product you're looking for doesn't exist or was renamed.</p>
          <a class="button button--primary" href="products.html">Browse all products</a>
        </section>`;
      }
      return;
    }

    $("productCategory").textContent = product.category;
    $("productName").textContent = product.title;
    $("productDescription").textContent = product.description;

    const feat = $("productFeatures");
    if (feat) {
      feat.replaceChildren();
      product.features.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        feat.append(li);
      });
    }

    $("productMeta").textContent = "Delivery: " + product.delivery;

    gallery();
    videos();

    fill($("variantSelect"), product.variants, (x) => x.id, (x) => x.name);
    fill($("meshSelect"), product.meshes, (x) => x.id, (x) => x.name);
    fill($("colourSelect"), product.colours, (x) => x, (x) => x);

    const meshField = $("meshField");
    if (meshField) meshField.hidden = product.meshes.length < 2;

    variant = product.variants[0];

    $("variantSelect").addEventListener("change", () => {
      variant = product.variants.find((x) => x.id === $("variantSelect").value) || product.variants[0];
      calculate();
    });
    $("meshSelect").addEventListener("change", calculate);
    $("calculateButton").addEventListener("click", calculate);

    ["widthInput", "heightInput", "quantityInput", "colourSelect"].forEach((k) => {
      $(k).addEventListener("input", () => { if (calc) calculate(); });
    });

    // Calculate once so the summary is never blank
    calculate();
  }

  /* ---------- calculation ---------- */
  function calculate() {
    const w = Number($("widthInput").value);
    const h = Number($("heightInput").value);
    const q = Number($("quantityInput").value);
    const r = rate();

    const valid = w > 0 && h > 0 && q >= 1 && q <= 100 && Number.isInteger(q);
    const effectiveWidth = valid && w < 24 ? 24 : w;
    const area = valid ? (effectiveWidth * h * q) / 144 : 0;
    const subtotal = r != null && valid ? area * r : 0;
    const pct = discountRate(area);
    const discount = subtotal * pct;
    const total = subtotal - discount;

    calc = {
      width: w, height: h, effectiveWidth, quantity: q, area,
      rate: r, subtotal, discountPercent: pct * 100, discount, total,
      colour: $("colourSelect").value,
      variant: variant?.name,
      mesh: product.meshes.find((x) => x.id === $("meshSelect").value)?.name,
      meshId: $("meshSelect").value
    };

    $("rateDisplay").textContent = r == null ? "Quotation required" : `${money(r)} / sq.ft.`;
    $("areaDisplay").textContent = `${area.toFixed(2)} sq.ft.`;
    $("subtotalDisplay").textContent = money(subtotal);
    $("discountPercent").textContent = `(${Math.round(pct * 100)}%)`;
    $("discountDisplay").textContent = `− ${money(discount)}`;
    $("finalPriceDisplay").textContent = money(total);

    const continueBtn = $("continueBooking");
    continueBtn.disabled = !(valid && r != null && total > 0);
    $("bookingAmount").textContent = money(total);

    let msg = "";
    if (r == null) msg = "This configuration requires a confirmed quotation. Online checkout is unavailable.";
    else if (!valid) msg = "Enter valid width, height and quantity (1–100).";
    else if (w < 24) msg = "Width below 24 inches is calculated as 24 inches (2 feet).";
    const status = $("priceStatus");
    status.textContent = msg;
    status.setAttribute("aria-live", "polite");

    return calc;
  }

  /* ---------- booking ---------- */
  $("continueBooking").addEventListener("click", () => {
    calculate();
    const sec = $("bookingSection");
    sec.hidden = false;
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("bookingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!calc || calc.rate == null) {
      $("bookingStatus").textContent = "Calculate a valid price first.";
      return;
    }
    const f = new FormData(e.currentTarget);
    const phone = String(f.get("phone") || "").trim();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      $("bookingStatus").textContent = "Enter a valid 10-digit Indian mobile number.";
      return;
    }

    if (!API_BASE) {
      $("bookingStatus").textContent =
        "Payment service is not configured. Please call 9483037385 to place this order.";
      return;
    }

    const payload = {
      productId: id,
      productName: product.title,
      variantId: variant.id,
      variant: calc.variant,
      meshId: calc.meshId,
      mesh: calc.mesh,
      colour: calc.colour,
      widthInches: calc.width,
      heightInches: calc.height,
      quantity: calc.quantity,
      customer: {
        name: String(f.get("name")).trim(),
        phone,
        email: String(f.get("email") || "").trim(),
        address: String(f.get("address")).trim(),
        landmark: String(f.get("landmark") || "").trim(),
        city: String(f.get("city")).trim(),
        pincode: String(f.get("pincode")).trim(),
        notes: String(f.get("notes") || "").trim()
      }
    };

    const btn = $("payNowButton");
    btn.disabled = true;
    btn.textContent = "Creating secure payment…";
    $("bookingStatus").textContent = "Connecting to payment service…";

    try {
      const r = await fetch(`${API_BASE}/api/orders/create-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || "Unable to create payment.");
      if (!window.Razorpay) throw new Error("Razorpay Checkout did not load.");

      const rz = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "Raj Marketing Mysore",
        description: product.title,
        order_id: data.razorpayOrderId,
        prefill: { name: payload.customer.name, email: payload.customer.email, contact: payload.customer.phone },
        notes: { orderReference: data.orderReference },
        theme: { color: "#4a9eff" },
        handler: async (p) => {
          $("bookingStatus").textContent = "Payment received. Verifying securely…";
          try {
            const vr = await fetch(`${API_BASE}/api/orders/verify-payment`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderReference: data.orderReference,
                razorpay_order_id: p.razorpay_order_id,
                razorpay_payment_id: p.razorpay_payment_id,
                razorpay_signature: p.razorpay_signature
              })
            });
            const v = await vr.json();
            if (!vr.ok) throw new Error(v.message || "Verification failed.");
            success(v);
          } catch (err) {
            $("bookingStatus").textContent =
              `Payment verification pending. Save payment ID ${p.razorpay_payment_id} and call 9483037385.`;
            console.error(err);
          }
        },
        modal: {
          ondismiss: () => {
            btn.disabled = false;
            btn.textContent = "Proceed to secure payment";
            $("bookingStatus").textContent = "Payment window closed. Order is not confirmed until payment succeeds.";
          }
        }
      });

      rz.on("payment.failed", () => {
        btn.disabled = false;
        btn.textContent = "Try payment again";
        $("bookingStatus").textContent = "Payment failed or cancelled. No paid order was confirmed.";
      });

      rz.open();
    } catch (err) {
      $("bookingStatus").textContent = err.message;
      btn.disabled = false;
      btn.textContent = "Try payment again";
      console.error(err);
    }
  });

  /* ---------- success ---------- */
  function success(d) {
    $("bookingSection").hidden = true;
    $("order-config-placeholder")?.remove();
    $("orderSuccess").hidden = false;
    $("successMessage").textContent = "Razorpay payment verified. Your order has been recorded.";

    const rows = [
      ["Order number", d.orderNumber],
      ["Payment status", "Paid"],
      ["Amount paid", money(d.amount / 100)],
      ["Product", product.title],
      ["Delivery city", d.deliveryCity]
    ];
    const box = $("successDetails");
    box.replaceChildren();
    rows.forEach(([k, v]) => {
      const row = document.createElement("div");
      row.className = "success-row";
      const a = document.createElement("span");
      const b = document.createElement("strong");
      a.textContent = k;
      b.textContent = v || "—";
      row.append(a, b);
      box.append(row);
    });

    $("deliveryNote").textContent = product.delivery;
    $("orderSuccess").scrollIntoView({ behavior: "smooth" });
  }

  init();
})();
