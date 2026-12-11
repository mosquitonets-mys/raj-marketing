(() => {
  "use strict";
  const PHONE = "919483037385";
  const base = String(window.RM_CONFIG?.basePath || "/raj-marketing").replace(/\/$/, "");
  const asset = (path) => `${base}/${String(path || "").replace(/^\/+/, "")}`;
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const safeLink = (value, fallback) => {
    const raw = String(value || "").trim();
    return /^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(raw) && !/^javascript:/i.test(raw) ? raw : fallback;
  };
  const productLink = (product) => {
    if (product.url) return safeLink(product.url, "products.html");
    if (product.id !== undefined && product.id !== null && String(product.id).trim()) {
      return `${base}/pages/product-details/product.html?id=${encodeURIComponent(product.id)}`;
    }
    return "products.html";
  };
  function productCard(product) {
    const name = escapeHTML(product.name || product.title || "Mosquito Net System");
    const category = escapeHTML(product.category || "Mosquito net system");
    const description = escapeHTML(product.homeDescription || product.blurb || product.description ||
      "Made-to-measure mosquito-net option. Contact our team to check suitability and available finishes.");
    const alt = escapeHTML((product.imageAlts && product.imageAlts[0]) || product.name || "Mosquito net product");
    const image = asset(product.image || "assets/images/product-placeholder.svg");
    const link = escapeHTML(productLink(product));
    const featureList = Array.isArray(product.features) ? product.features :
      Array.isArray(product.highlights) ? product.highlights : [];
    const features = featureList.slice(0, 3).map((item) => `<li>${escapeHTML(item)}</li>`).join("");
    return `<article class="rm-card">
      <a href="${link}" aria-label="View ${name} details">
        <img src="${escapeHTML(image)}" alt="${alt}" loading="lazy" width="480" height="360"
          onerror="this.onerror=null;this.src='${escapeHTML(asset("assets/images/product-placeholder.svg"))}'">
      </a>
      <div class="rm-card__body">
        <small>${category}</small><h3>${name}</h3><p>${description}</p>
        ${features ? `<ul class="rm-card__features">${features}</ul>` : ""}
        <a class="rm-card__link" href="${link}">Explore product details <span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  }
  function renderProducts() {
    const track = document.getElementById("homeProductGrid");
    if (!track) return;
    track.setAttribute("aria-busy", "true");
    const products = Array.isArray(window.RM_PRODUCTS) ? window.RM_PRODUCTS : [];
    if (!products.length) {
      track.innerHTML = `<p class="rm-empty">Our product catalogue is being updated. Please <a href="tel:+${PHONE}">call 9483037385</a> or <a href="https://wa.me/${PHONE}" target="_blank" rel="noopener">WhatsApp Raj Marketing Mysore</a> for product details.</p>`;
    } else {
      track.innerHTML = products.map(productCard).join("");
    }
    track.setAttribute("aria-busy", "false");
  }
  function initProductSlider() {
    const track = document.getElementById("homeProductGrid");
    if (!track) return;
    document.querySelectorAll("[data-scroll]").forEach((button) => {
      button.addEventListener("click", () => {
        const direction = button.dataset.scroll === "next" ? 1 : -1;
        const card = track.querySelector(".rm-card");
        const distance = card ? card.getBoundingClientRect().width + 18 : Math.min(track.clientWidth * .8, 320);
        track.scrollBy({ left: direction * distance, behavior: "smooth" });
      });
    });
  }
  function initBookingForm() {
    const form = document.getElementById("securityBookingForm");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const customerName = String(data.get("customerName") || "").trim();
      const mobile = String(data.get("mobile") || "").replace(/\D/g, "");
      if (mobile.length !== 10) {
        form.elements.mobile.setCustomValidity("Please enter a valid 10-digit mobile number.");
        form.elements.mobile.reportValidity();
        form.elements.mobile.setCustomValidity("");
        return;
      }
      const lines = [
        "NEW SECURITY PLEATED NET ENQUIRY",
        `Customer name: ${customerName}`,
        `Mobile number: ${mobile}`,
        `Area / locality: ${String(data.get("area") || "").trim()}`,
        `Opening: ${data.get("openingType") || "Not specified"}`,
        `Product: ${data.get("productType") || "Not specified"}`,
        `Frame finish: ${data.get("frameColour") || "Not decided"}`,
        `Foldable colour: ${data.get("foldColour") || "Not decided"}`,
        `Additional details: ${String(data.get("notes") || "").trim() || "None"}`,
        "",
        "Please contact me to arrange an on-site visit and take exact measurements.",
        "I understand Security Pleated Net delivery is scheduled one week after exact site measurements are taken."
      ];
      const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
      const confirmation = document.getElementById("securityBookingConfirmation");
      if (confirmation) {
        confirmation.hidden = false;
        confirmation.textContent = "Your enquiry is ready in WhatsApp. Please press Send in WhatsApp to submit it. Our team will then contact you to arrange the site measurement.";
      }
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = url;
    });
  }
  function initShareButtons() {
    const shareButton = document.getElementById("rmNativeShare");
    const copyButton = document.getElementById("rmCopyLink");
    const status = document.getElementById("rmShareStatus");
    const shareData = {
      title: "Raj Marketing Mysore",
      text: "Explore mosquito nets for windows and doors from Raj Marketing Mysore.",
      url: "https://www.rajmarketingmysore.info/"
    };
    shareButton?.addEventListener("click", async () => {
      if (navigator.share) {
        try { await navigator.share(shareData); }
        catch (error) {
          if (error?.name !== "AbortError" && status) status.textContent = "Sharing was not completed. You can copy the website link instead.";
        }
      } else if (status) {
        status.textContent = "Use Copy website link, then paste it into Instagram, WhatsApp or another app.";
      }
    });
    copyButton?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shareData.url);
        if (status) status.textContent = "Website link copied. Paste it into Instagram, WhatsApp or another app.";
      } catch (_) {
        if (status) status.textContent = shareData.url;
      }
    });
  }
  function init() {
    renderProducts();
    initProductSlider();
    initBookingForm();
    initShareButtons();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();