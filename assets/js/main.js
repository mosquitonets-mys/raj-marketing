(() => {
  "use strict";
  const cfg = window.RM_CONFIG || {};
  const base = String(cfg.basePath || "").replace(/\/$/, "");
  window.rmUrl = (path) => `${base}/${String(path).replace(/^\/+/, "")}`;

  // Pages with shared header/footer placeholders get the common shell automatically.
  function ensureSharedShellAssets() {
    if (!document.getElementById("siteHeader") && !document.getElementById("siteFooter")) return;
    const cssHref = `${base}/assets/css/header-footer.css`;
    const jsSrc = `${base}/assets/js/header-footer.js`;
    if (![...document.querySelectorAll('link[rel="stylesheet"]')].some(x => x.getAttribute("href") === cssHref)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = cssHref;
      document.head.appendChild(link);
    }
    if (![...document.scripts].some(x => (x.getAttribute("src") || "").includes("/assets/js/header-footer.js"))) {
      const script = document.createElement("script");
      script.src = jsSrc;
      script.defer = true;
      document.head.appendChild(script);
    }
  }

  function configureSharedContent() {
    const business = cfg.business || {};
    document.querySelectorAll("[data-rm-phone]").forEach((element) => {
      if (business.phone) {
        element.href = `tel:${business.phone.replace(/[^\d+]/g, "")}`;
        element.textContent = business.phone;
      } else {
        element.removeAttribute("href");
        element.textContent = "Phone number to be confirmed";
      }
    });
    document.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = new Date().getFullYear();
    });
    const current = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-active-page]").forEach((element) => {
      const href = element.getAttribute("href") || "";
      if (href.endsWith(current)) element.setAttribute("aria-current", "page");
    });
  }

  ensureSharedShellAssets();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", configureSharedContent, { once: true });
  } else {
    configureSharedContent();
  }
})();
