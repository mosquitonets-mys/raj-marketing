(() => {
  "use strict";

  if (window.RM_HEADER_FOOTER_INITIALIZED) return;
  window.RM_HEADER_FOOTER_INITIALIZED = true;

  const cfg = window.RM_CONFIG || {};
  const script = document.currentScript;

  let detectedRoot = "";

  try {
    if (script?.src) {
      detectedRoot = new URL("../../", script.src)
        .pathname.replace(/\/$/, "");
    }
  } catch (error) {
    console.error("Unable to detect website base path:", error);
  }

const cfg = window.RM_CONFIG || {};

const base = String(cfg.basePath || "/raj-marketing")
  .replace(/\/$/, "");

const url = (path) =>
  `${base}/${String(path).replace(/^\/+/, "")}`;

  function resolveComponentLinks(container) {
    container.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");

      if (!href) return;

      if (/^(#|https?:|mailto:|tel:|javascript:)/i.test(href)) {
        return;
      }

      link.href = url(href);
    });
  }

  async function mount(selector, file) {
    const target = document.querySelector(selector);

    if (!target) return false;

    try {
      const response = await fetch(url(file), {
        cache: "no-cache"
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      target.innerHTML = await response.text();
      resolveComponentLinks(target);

      return true;

    } catch (error) {
      console.error(`Unable to load ${file}:`, error);

      target.innerHTML = `
        <div class="rm-component-warning">
          Unable to load website navigation.
          Please refresh the page or contact Raj Marketing Mysore.
        </div>
      `;

      return false;
    }
  }

  function initMenu() {
    const toggle = document.getElementById("rmMenuToggle");
    const drawer = document.getElementById("rmDrawer");
    const backdrop = document.getElementById("rmMenuBackdrop");
    const close = document.getElementById("rmMenuClose");

    if (!toggle || !drawer || !backdrop) return;

    let closingTimer;

    function openMenu() {
      clearTimeout(closingTimer);

      backdrop.hidden = false;
      drawer.inert = false;

      requestAnimationFrame(() => {
        drawer.classList.add("is-open");
        backdrop.classList.add("is-visible");
      });

      toggle.classList.add("is-active");
      toggle.setAttribute("aria-expanded", "true");
      drawer.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-label", "Close navigation menu");

      document.body.classList.add("rm-menu-open");

      close?.focus();
    }

    function closeMenu(returnFocus = true) {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-visible");

      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");

      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("rm-menu-open");

      closingTimer = window.setTimeout(() => {
        backdrop.hidden = true;
        drawer.inert = true;
      }, 280);

      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", () => {
      if (drawer.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    close?.addEventListener("click", () => closeMenu());

    backdrop.addEventListener("click", () => closeMenu());

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        drawer.classList.contains("is-open")
      ) {
        closeMenu();
      }
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu(false));
    });

    // Highlight the current page in the drawer.
    const current = location.pathname.split("/").pop() || "index.html";

    drawer.querySelectorAll("a[href]").forEach((link) => {
      const target = new URL(link.href, location.href);

      if (target.pathname.split("/").pop() === current) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function fillFooterAndWhatsApp() {
    document.querySelectorAll("[data-rm-year]").forEach((element) => {
      element.textContent = new Date().getFullYear();
    });

    const number = String(cfg.business?.whatsapp || "")
      .replace(/\D/g, "");

    document.querySelectorAll(".rm-whatsapp").forEach((link) => {
      if (/^\d{10,15}$/.test(number)) {
        const message = encodeURIComponent(
          link.dataset.message ||
          "Hello Raj Marketing Mysore. I need information about mosquito nets."
        );

        link.href = `https://wa.me/${number}?text=${message}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

      } else {
        link.href = "#";

        link.addEventListener("click", (event) => {
          event.preventDefault();

          alert(
            "WhatsApp number is not configured in assets/js/config.js."
          );
        });
      }
    });
  }

  async function initialize() {
    const results = await Promise.all([
      mount("#siteHeader", "components/header.html"),
      mount("#siteFooter", "components/footer.html")
    ]);

    if (results[0]) initMenu();

    fillFooterAndWhatsApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, {
      once: true
    });
  } else {
    initialize();
  }
})();
