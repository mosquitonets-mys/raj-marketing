(() => {
  "use strict";

  const CONFIG = window.RM_CONFIG || {};
  const BASE = String(CONFIG.basePath || "/raj-marketing").replace(/\/+$/, "");
  const asset = (path) => `${BASE}/${String(path || "").replace(/^\/+/, "")}`;
  const productUrl = (id) => `${BASE}/pages/product-details/product.html?id=${encodeURIComponent(String(id || ""))}`;

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function makeSkeleton(count = 6) {
    return Array.from({ length: count }, () => `
      <article class="rm-card rm-card--skeleton" aria-hidden="true">
        <div class="rm-card__skel-img"></div>
        <div class="rm-card__body">
          <div class="rm-skel-line rm-skel-line--sm"></div>
          <div class="rm-skel-line"></div>
          <div class="rm-skel-line rm-skel-line--md"></div>
        </div>
      </article>`).join("");
  }

  function makeProductCard(product) {
    const id = String(product?.id ?? "");
    const name = String(product?.name || "Mosquito net system");
    const image = asset(product?.image || "assets/images/product-placeholder.svg");
    const alt = String(product?.imageAlts?.[0] || name);
    const category = String(product?.category || "Mosquito net system");
    const description = String(product?.blurb || product?.description || "Made-to-measure mosquito-net option.");

    return `
      <article class="rm-card">
        <a href="${productUrl(id)}" aria-label="View details for ${escapeHTML(name)}">
          <img src="${escapeHTML(image)}" alt="${escapeHTML(alt)}"
               loading="lazy" decoding="async" width="400" height="300"
               onerror="this.onerror=null;this.src='${asset("assets/images/product-placeholder.svg")}'">
        </a>
        <div class="rm-card__body">
          <small>${escapeHTML(category)}</small>
          <h3>${escapeHTML(name)}</h3>
          <p>${escapeHTML(description)}</p>
          <a class="rm-card__link" href="${productUrl(id)}">Explore product <span aria-hidden="true">→</span></a>
        </div>
      </article>`;
  }

  function renderProducts() {
    const grid = document.getElementById("homeProductGrid");
    if (!grid) return;
    grid.setAttribute("aria-busy", "true");
    grid.innerHTML = makeSkeleton();

    requestAnimationFrame(() => {
      const products = Array.isArray(window.RM_PRODUCTS) ? window.RM_PRODUCTS : [];
      const visibleProducts = products.filter((item) => item && item.id && item.name);
      if (!visibleProducts.length) {
        grid.innerHTML = `
          <p class="rm-empty">
            Our product catalogue is temporarily unavailable.
            <a href="tel:+919483037385">Call 94830 37385</a> or
            <a href="https://wa.me/919483037385" target="_blank" rel="noopener">message us on WhatsApp</a>
            for assistance.
          </p>`;
      } else {
        grid.innerHTML = visibleProducts.slice(0, 12).map(makeProductCard).join("");
      }
      grid.setAttribute("aria-busy", "false");
    });
  }

  function bindProductSlider() {
    document.querySelectorAll("[data-scroll]").forEach((button) => {
      button.addEventListener("click", () => {
        const track = document.getElementById("homeProductGrid");
        if (!track) return;
        const direction = button.dataset.scroll === "next" ? 1 : -1;
        track.scrollBy({ left: direction * Math.min(track.clientWidth * 0.8, 330), behavior: "smooth" });
      });
    });
  }

  function bindSecurityBooking() {
    const form = document.getElementById("securityBookingForm");
    if (!form) return;

    const width = form.elements.namedItem("width");
    const height = form.elements.namedItem("height");
    const quantity = form.elements.namedItem("quantity");
    const area = document.getElementById("securitySqft");
    const rounded = document.getElementById("securityRounded");
    const opening = document.getElementById("openingType");
    const doorWrap = document.getElementById("existingDoorWrap");
    const doorMaterial = form.elements.namedItem("existingDoor");
    const confirmation = document.getElementById("securityBookingConfirmation");

    const updateArea = () => {
      const w = Number(width.value), h = Number(height.value), q = Number(quantity.value);
      if (w > 0 && h > 0 && q > 0) {
        const rw = Math.ceil(w), rh = Math.ceil(h), total = rw * rh * q;
        area.textContent = `${total} sq.ft`;
        rounded.textContent = `${rw} ft × ${rh} ft × ${q} = ${total} sq.ft (rounded up)`;
      } else {
        area.textContent = "— sq.ft";
        rounded.textContent = "Rounded dimensions will appear here.";
      }
    };

    [width, height, quantity].forEach((field) => field.addEventListener("input", updateArea));
    opening.addEventListener("change", () => {
      const isDoor = opening.value === "Door";
      doorWrap.hidden = !isDoor;
      doorMaterial.required = isDoor;
      if (!isDoor) doorMaterial.value = "";
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const rawWidth = Number(data.get("width")), rawHeight = Number(data.get("height"));
      const qty = Number(data.get("quantity"));
      if (!(rawWidth > 0 && rawHeight > 0 && qty > 0)) return;

      const roundedWidth = Math.ceil(rawWidth), roundedHeight = Math.ceil(rawHeight);
      const total = roundedWidth * roundedHeight * qty;
      const lines = [
        "NEW SECURITY PLEATED NET ENQUIRY",
        `Customer: ${data.get("customerName")}`,
        `Mobile: ${data.get("mobile")}`,
        `Address: ${data.get("address")}`,
        "Product: Security Pleated Net / Foldable Aluminium Sliding System",
        `Requirement: ${data.get("openingType")}`,
        `Existing door: ${data.get("existingDoor") || "Not applicable"}`,
        `Aluminium frame finish: ${data.get("frameColour")}`,
        `Foldable aluminium colour: ${data.get("foldColour")}`,
        `Entered size: ${rawWidth} ft × ${rawHeight} ft`,
        `Rounded size: ${roundedWidth} ft × ${roundedHeight} ft`,
        `Quantity: ${qty}`,
        `Estimated area: ${total} sq.ft`,
        "Please contact me to verify measurements, configuration and quotation."
      ];
      const whatsappUrl = `https://wa.me/919483037385?text=${encodeURIComponent(lines.join("\n"))}`;
      confirmation.hidden = false;
      confirmation.textContent = "Your enquiry is ready. WhatsApp will open in a new tab; press Send there to submit it to Raj Marketing Mysore.";
      const newWindow = window.open(whatsappUrl, "_blank");
      if (newWindow) newWindow.opener = null;
      else window.location.href = whatsappUrl;
    });
  }

  function init() {
    renderProducts();
    bindProductSlider();
    bindSecurityBooking();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
