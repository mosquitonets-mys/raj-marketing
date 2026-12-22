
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


/* About section: 10-video autoplay carousel with manual left/right controls */
(() => {
  const slider = document.getElementById("aboutVideoSlider");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll("[data-video-slide]"));
  const position = document.getElementById("aboutVideoPosition");
  const previous = document.getElementById("aboutVideoPrev");
  const next = document.getElementById("aboutVideoNext");
  let activeIndex = 0;
  let autoplayTimer;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const video = slide.querySelector("video");
      const active = i === activeIndex;
      slide.classList.toggle("is-active", active);
      if (!active && video) video.pause();
      if (active && video) {
        video.muted = true;
        const playAttempt = video.play();
        if (playAttempt && typeof playAttempt.catch === "function") playAttempt.catch(() => {});
      }
    });
    if (position) position.textContent = `${String(activeIndex + 1).padStart(2, "0")} / 10`;
  };

  const restartAutoplay = () => {
    window.clearInterval(autoplayTimer);
    autoplayTimer = window.setInterval(() => {
      if (!document.hidden) showSlide(activeIndex + 1);
    }, 7000);
  };

  previous?.addEventListener("click", () => { showSlide(activeIndex - 1); restartAutoplay(); });
  next?.addEventListener("click", () => { showSlide(activeIndex + 1); restartAutoplay(); });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) showSlide(activeIndex);
  });

  showSlide(0);
  restartAutoplay();
})();
