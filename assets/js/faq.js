document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".faq-item button").forEach((button) => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      const answer = button.nextElementSibling;
      answer.hidden = expanded;
      button.querySelector(".faq-symbol").textContent = expanded ? "+" : "−";
    });
  });
});
