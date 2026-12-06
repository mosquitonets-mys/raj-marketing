(() => {
  "use strict";

  const base = String(window.RM_CONFIG?.basePath || "/raj-marketing").replace(/\/$/, "");
  const asset = (p) => `${base}/${String(p || "").replace(/^\/+/, "")}`;
  const detail = (id) => `${base}/pages/product-details/product.html?id=${encodeURIComponent(id)}`;

  function skeleton(n = 8) {
    return Array.from({ length: n }, () => `
      <article class="rm-card rm-card--skeleton" aria-hidden="true">
        <div class="rm-card__skel-img"></div>
        <div class="rm-card__body">
          <div class="rm-skel-line rm-skel-line--sm"></div>
          <div class="rm-skel-line"></div>
          <div class="rm-skel-line rm-skel-line--md"></div>
        </div>
      </article>`).join("");
  }

  function card(p) {
    const alt = (p.imageAlts && p.imageAlts[0]) || p.name || "Mosquito net product";
    return `
      <article class="rm-card">
        <a href="${detail(p.id)}" aria-label="View details for ${p.name}">
          <img src="${asset(p.image)}" alt="${alt}" loading="lazy" width="400" height="300"
               onerror="this.onerror=null;this.src='${asset("assets/images/product-placeholder.svg")}'">
        </a>
        <div class="rm-card__body">
          <small>${p.category || "Mosquito net system"}</small>
          <h3>${p.name}</h3>
          <p>${p.blurb || p.description || "Made-to-measure mosquito-net option."}</p>
          <a class="rm-card__link" href="${detail(p.id)}">View product details →</a>
        </div>
      </article>`;
  }

  function render() {
    const grid = document.getElementById("homeProductGrid");
    if (!grid) return;
    grid.setAttribute("aria-busy", "true");
    grid.innerHTML = skeleton(8);

    // Simulate the (fast) catalogue read so the skeleton is briefly visible only if slow.
    requestAnimationFrame(() => {
      const list = Array.isArray(window.RM_PRODUCTS) ? window.RM_PRODUCTS : [];
      if (!list.length) {
        grid.innerHTML = `<p class="rm-empty">Product catalogue is temporarily unavailable. Please <a href="tel:+919483037385">call 9483037385</a> or <a href="https://wa.me/919483037385">WhatsApp us</a>.</p>`;
        grid.setAttribute("aria-busy", "false");
        return;
      }
      grid.innerHTML = list.map(card).join("");
      grid.setAttribute("aria-busy", "false");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render, { once: true });
  } else {
    render();
  }
})();
