/* Products grid renderer with search + category filter + skeleton + empty state. */
(() => {
  "use strict";

  const base = String(window.RM_CONFIG?.basePath || "/raj-marketing").replace(/\/$/, "");
  const asset = (p) => `${base}/${String(p || "").replace(/^\/+/, "")}`;
  const detail = (id) => `${base}/pages/product-details/product.html?id=${encodeURIComponent(id)}`;
  const placeholder = asset("assets/images/product-placeholder.svg");

  const state = { q: "", cat: "all" };
  let all = [];

  function card(p) {
    const alt = (p.imageAlts && p.imageAlts[0]) || p.name || "Mosquito net product";
    return `
      <article class="product-card" data-cat="${p.category}">
        <img src="${asset(p.image)}" alt="${alt}" loading="lazy" width="400" height="300"
             onerror="this.onerror=null;this.src='${placeholder}'">
        <div class="product-card__body">
          <p class="eyebrow">${p.category || "Mosquito net system"}</p>
          <h3>${p.name}</h3>
          <p class="muted">${p.blurb || p.description || ""}</p>
          <a class="text-link" href="${detail(p.id)}">View product details →</a>
        </div>
      </article>`;
  }

  function skeleton(n = 8) {
    return Array.from({ length: n }, () => `
      <article class="product-card product-card--skeleton" aria-hidden="true">
        <div class="rm-card__skel-img"></div>
        <div class="product-card__body">
          <div class="rm-skel-line rm-skel-line--sm"></div>
          <div class="rm-skel-line"></div>
          <div class="rm-skel-line rm-skel-line--md"></div>
        </div>
      </article>`).join("");
  }

  function filtered() {
    const q = state.q.toLowerCase().trim();
    return all.filter((p) => {
      const catOk = state.cat === "all" || p.category === state.cat;
      const qOk =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q);
      return catOk && qOk;
    });
  }

  function render() {
    const grid = document.querySelector("[data-product-grid]");
    if (!grid) return;
    grid.setAttribute("aria-busy", "true");

    const list = filtered();
    if (!all.length) {
      grid.innerHTML = `<p>Product catalogue unavailable. Please <a href="tel:+919483037385">call 9483037385</a>.</p>`;
      grid.setAttribute("aria-busy", "false");
      return;
    }
    if (!list.length) {
      grid.innerHTML = `<p class="rm-empty">No products match your search. <button type="button" class="text-link" id="rmResetFilters">Clear filters</button></p>`;
      document.getElementById("rmResetFilters")?.addEventListener("click", () => {
        state.q = "";
        state.cat = "all";
        const input = document.getElementById("rmProductSearch");
        if (input) input.value = "";
        const sel = document.getElementById("rmCategoryFilter");
        if (sel) sel.value = "all";
        render();
      });
      grid.setAttribute("aria-busy", "false");
      return;
    }
    grid.innerHTML = list.map(card).join("");
    grid.setAttribute("aria-busy", "false");
  }

  function mountControls() {
    const grid = document.querySelector("[data-product-grid]");
    if (!grid || document.getElementById("rmProductControls")) return;

    const cats = ["all", ...Array.from(new Set(all.map((p) => p.category).filter(Boolean)))];
    const wrap = document.createElement("div");
    wrap.id = "rmProductControls";
    wrap.className = "rm-product-controls";
    wrap.innerHTML = `
      <label class="field">
        <span class="visually-hidden">Search products</span>
        <input id="rmProductSearch" type="search" placeholder="Search mosquito nets…" autocomplete="off">
      </label>
      <label class="field">
        <span class="visually-hidden">Filter by category</span>
        <select id="rmCategoryFilter">
          ${cats.map((c) => `<option value="${c}">${c === "all" ? "All categories" : c}</option>`).join("")}
        </select>
      </label>`;
    grid.parentNode.insertBefore(wrap, grid);

    document.getElementById("rmProductSearch").addEventListener("input", (e) => {
      state.q = e.target.value;
      render();
    });
    document.getElementById("rmCategoryFilter").addEventListener("change", (e) => {
      state.cat = e.target.value;
      render();
    });
  }

  function boot() {
    const grid = document.querySelector("[data-product-grid]");
    if (!grid) return;
    grid.innerHTML = skeleton(8);
    all = Array.isArray(window.RM_PRODUCTS) ? window.RM_PRODUCTS : [];
    mountControls();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
