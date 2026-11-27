(() => {
  const cfg = window.RM_CONFIG || {};
  const scriptUrl = document.currentScript && document.currentScript.src;
  const detectedRoot = scriptUrl
    ? new URL("../../", scriptUrl).pathname.replace(/\/$/, "")
    : "";
  const base = (cfg.basePath || detectedRoot || "").replace(/\/$/, "");
  const url = (path) => `${base}/${String(path).replace(/^\/+/, "")}`;

  async function mount(selector, file) {
    const target = document.querySelector(selector);
    if (!target) return;
    try {
      const response = await fetch(url(file));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      target.innerHTML = await response.text();
      target.querySelectorAll("a[href]").forEach((link) => {
        const href = link.getAttribute("href");
        if (href && !/^(#|https?:|mailto:|tel:|javascript:)/i.test(href)) {
          link.href = url(href);
        }
      });
    } catch (err) {
      console.error(`Unable to load ${file}`, err);
      target.innerHTML = `<p class="rm-component-warning">Unable to load page navigation. Please run the site through a web server.</p>`;
    }
  }

  function initMenu() {
    const toggle = document.getElementById("rmMenuToggle");
    const drawer = document.getElementById("rmDrawer");
    const backdrop = document.getElementById("rmMenuBackdrop");
    const close = document.getElementById("rmMenuClose");
    if (!toggle || !drawer || !backdrop) return;

    const openMenu = () => {
      drawer.classList.add("is-open");
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add("is-visible"));
      toggle.classList.add("is-active");
      toggle.setAttribute("aria-expanded", "true");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("rm-menu-open");
      close?.focus();
    };
    const closeMenu = () => {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-visible");
      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("rm-menu-open");
      window.setTimeout(() => {
        backdrop.hidden = true;
      }, 260);
      toggle.focus();
    };
    toggle.addEventListener("click", () =>
      drawer.classList.contains("is-open") ? closeMenu() : openMenu()
    );
    close?.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", closeMenu);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open"))
        closeMenu();
    });
    drawer
      .querySelectorAll("a")
      .forEach((link) => link.addEventListener("click", closeMenu));
  }

  function fillFooterAndWhatsApp() {
    document
      .querySelectorAll("[data-rm-year]")
      .forEach((el) => (el.textContent = new Date().getFullYear()));
    const number = cfg.business?.whatsapp || "";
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
            "Please configure the business WhatsApp number in assets/js/config.js."
          );
        });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    await Promise.all([
      mount("#siteHeader", "components/header.html"),
      mount("#siteFooter", "components/footer.html"),
    ]);
    initMenu();
    fillFooterAndWhatsApp();
  });
})();
