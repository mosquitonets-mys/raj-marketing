
/* =================================
   RAJ MARKETING - WEBSITE SCRIPT
================================= */

// Current year
const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Smooth navigation
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", function (event) {
    const targetId = this.getAttribute("href");

    if (targetId.length > 1) {
      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    }
  });
});

// Product enquiry links open WhatsApp directly using their own product message.
// No click interception is needed here; this avoids opening duplicate tabs.

// Simple reveal animation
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
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    element.classList.add("reveal");
    observer.observe(element);
  });
}

// Console identification
console.log("Raj Marketing Website Loaded Successfully");


/* Horizontal slider arrow controls */
document.querySelectorAll("[data-scroll-target][data-direction]").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.scrollTarget);
    const direction = Number(button.dataset.direction || 1);

    if (target) {
      const firstSlide = target.querySelector(".product-card, .recent-gallery-slide");
      const step = firstSlide ? firstSlide.getBoundingClientRect().width + 24 : target.clientWidth * 0.9;

      target.scrollBy({
        left: direction * step,
        behavior: "smooth"
      });
    }
  });
});
