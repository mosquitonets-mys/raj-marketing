/* RAJ MARKETING - SITE COMPONENTS + INTERACTIONS */
(async function loadSiteComponents() {
  const load = async (targetId, file) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    try {
      const response = await fetch(file);
      if (!response.ok) throw new Error(`${file} returned ${response.status}`);
      target.innerHTML = await response.text();
    } catch (error) {
      console.error(`Could not load ${file}:`, error);
    }
  };

  await Promise.all([
    load("site-header", "header.html"),
    load("site-footer", "footer.html")
  ]);

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Delegated smooth navigation also works for separately loaded header/footer.
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  // Product and installation gallery arrows.
  document.querySelectorAll("[data-scroll-target][data-direction]").forEach(button => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.scrollTarget);
      if (!target) return;
      const slide = target.querySelector(".product-card, .recent-gallery-slide");
      const gap = 24;
      const step = slide ? slide.getBoundingClientRect().width + gap : target.clientWidth * 0.9;
      target.scrollBy({ left: Number(button.dataset.direction || 1) * step, behavior: "smooth" });
    });
  });

  // Reveal animation.
  const revealElements = document.querySelectorAll(
    ".product-card, .benefit, .about-content, .intro-section, .recent-work-card"
  );
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach(element => { element.classList.add("reveal"); observer.observe(element); });
  }

  // Hide the text placeholder when a product image loads successfully.
  document.querySelectorAll(".product-photo").forEach(img => {
    const hidePlaceholder = () => {
      const placeholder = img.parentElement.querySelector(".product-placeholder");
      if (placeholder) placeholder.style.display = "none";
    };
    if (img.complete && img.naturalWidth > 0) hidePlaceholder();
    else img.addEventListener("load", hidePlaceholder, { once: true });
  });

  console.log("Raj Marketing website loaded");
})();
