(() => {
  "use strict";

  const base = String(window.RM_CONFIG?.basePath || "").replace(/\/$/, "");
  const asset = (p) => `${base}/${String(p || "").replace(/^\/+/, "")}`;
  const placeholder = asset("assets/images/product-placeholder.svg");

  function collect() {
    const products = Object.values(window.RM_PRODUCT_DETAILS || {});
    return products.flatMap((p) =>
      (p.images || []).map((src, i) => ({
        src,
        alt: p.imageAlts?.[i] || `${p.title} image ${i + 1}`,
        productId: p.id,
        productName: p.shortTitle || p.title
      }))
    );
  }

  let all = [];

  function render(filter) {
    const grid = document.getElementById("galleryGrid");
    grid.setAttribute("aria-busy", "true");
    const list = filter === "all" ? all : all.filter((x) => x.productId === filter);
    if (!list.length) {
      grid.innerHTML = `<p class="rm-empty">No photos available yet.</p>`;
      grid.setAttribute("aria-busy", "false");
      return;
    }
    grid.innerHTML = list
      .map(
        (x, i) => `
      <button type="button" data-i="${i}" data-src="${asset(x.src)}" data-alt="${x.alt}" aria-label="Enlarge: ${x.alt}">
        <img src="${asset(x.src)}" alt="${x.alt}" loading="lazy" width="400" height="300"
             onerror="this.onerror=null;this.src='${placeholder}'">
      </button>`
      )
      .join("");
    grid.setAttribute("aria-busy", "false");

    grid.querySelectorAll("button[data-src]").forEach((b) => {
      b.addEventListener("click", () => openLightbox(b.dataset.src, b.dataset.alt));
    });
  }

  function buildTabs() {
    const box = document.getElementById("galleryTabs");
    const items = [{ id: "all", name: "All photos" }];
    Object.values(window.RM_PRODUCT_DETAILS || {}).forEach((p) => {
      items.push({ id: p.id, name: p.shortTitle || p.title });
    });
    box.innerHTML = items
      .map(
        (t, i) =>
          `<button type="button" role="tab" aria-selected="${i === 0}" data-tab="${t.id}">${t.name}</button>`
      )
      .join("");
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-tab]");
      if (!b) return;
      box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      render(b.dataset.tab);
    });
  }

  function openLightbox(src, alt) {
    const lb = document.getElementById("lightbox");
    const img = document.getElementById("lightboxImg");
    img.src = src;
    img.alt = alt;
    lb.dataset.open = "true";
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    document.getElementById("lightbox").dataset.open = "false";
    document.body.style.overflow = "";
  }

  function boot() {
    all = collect();
    buildTabs();
    render("all");
    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
