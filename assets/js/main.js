(() => {
  "use strict";

  const cfg = window.RM_CONFIG || {};

  const base = String(cfg.basePath || "").replace(/\/$/, "");

  window.rmUrl = (path) =>
    `${base}/${String(path).replace(/^\/+/, "")}`;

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

    const current =
      location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll("[data-active-page]").forEach((element) => {
      const href = element.getAttribute("href") || "";

      if (href.endsWith(current)) {
        element.setAttribute("aria-current", "page");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", configureSharedContent, {
      once: true
    });
  } else {
    configureSharedContent();
  }
})();
