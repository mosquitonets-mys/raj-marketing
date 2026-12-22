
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

// Product enquiry buttons
document.querySelectorAll(".product-info a").forEach(link => {
  link.addEventListener("click", function () {
    const productName =
      this.closest(".product-info").querySelector("h3").textContent;

    const message =
      "Hello Raj Marketing, I am interested in " + productName + ". Please share more details.";

    const whatsappNumber = "91XXXXXXXXXX";

    if (!whatsappNumber.includes("X")) {
      window.open(
        "https://wa.me/" + whatsappNumber +
        "?text=" + encodeURIComponent(message),
        "_blank"
      );
    }
  });
});

// Simple reveal animation
const revealElements = document.querySelectorAll(
  ".product-card, .benefit, .about-content, .intro-section"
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
