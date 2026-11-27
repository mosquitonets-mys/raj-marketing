(() => {
  const cfg = window.RM_CONFIG || {};
  const base = (cfg.basePath || "").replace(/\/$/, "");
  window.rmUrl = (path) => `${base}/${String(path).replace(/^\/+/, "")}`;

  async function inject(selector, path) {
    const host = document.querySelector(selector);
    if (!host) return;
    try {
      const response = await fetch(window.rmUrl(path));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      host.innerHTML = await response.text();
    } catch (error) {
      console.error(`Could not load ${path}`, error);
      host.innerHTML = `<div class="container component-error">Page component could not load. Run this site through a local web server.</div>`;
    }
  }

  function configureSharedContent() {
    const business = cfg.business || {};
    const address = document.querySelector("#footerAddress");
    const year = document.querySelector("#currentYear");
    if (address)
      address.textContent = business.address || "Address to be confirmed";
    if (year) year.textContent = new Date().getFullYear();

    document.querySelectorAll("[data-rm-phone]").forEach((el) => {
      if (business.phone) {
        el.href = `tel:${business.phone.replace(/[^\d+]/g, "")}`;
        el.textContent = business.phone;
      } else {
        el.removeAttribute("href");
        el.textContent = "Phone number to be confirmed";
      }
    });

    document.querySelectorAll(".rm-whatsapp").forEach((el) => {
      const number = business.whatsapp || "";
      if (/^\d{10,15}$/.test(number)) {
        const msg = encodeURIComponent(
          el.dataset.message ||
            "Hello Raj Marketing Mysore. I would like to enquire about mosquito nets."
        );
        el.href = `https://wa.me/${number}?text=${msg}`;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.href = "#";
        el.addEventListener("click", (event) => {
          event.preventDefault();
          alert(
            "WhatsApp number is not configured. Update assets/js/config.js first."
          );
        });
      }
    });

    const menuButton = document.querySelector("#menuButton");
    const nav = document.querySelector("#primaryNav");
    if (menuButton && nav) {
      menuButton.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", String(open));
      });
      nav.querySelectorAll("a").forEach((link) =>
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          menuButton.setAttribute("aria-expanded", "false");
        })
      );
    }

    document
      .querySelectorAll("[data-year]")
      .forEach((el) => (el.textContent = new Date().getFullYear()));
  }

  document.addEventListener("DOMContentLoaded", async () => {
    await inject("#siteHeader", "components/header.html");
    await inject("#siteFooter", "components/footer.html");
    configureSharedContent();
    document.querySelectorAll("[data-active-page]").forEach((el) => {
      const current = location.pathname.split("/").pop() || "index.html";
      if (el.getAttribute("href")?.endsWith(current))
        el.setAttribute("aria-current", "page");
    });
  });
})();
