document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#contactForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const mobile = String(data.get("mobile") || "").trim();
    if (!name || !/^[6-9]\d{9}$/.test(mobile)) {
      document.querySelector("#contactStatus").textContent =
        "Please enter your name and a valid 10-digit mobile number.";
      return;
    }
    const message = `Hello Raj Marketing Mysore.\nName: ${name}\nMobile: ${mobile}\nProduct: ${ data.get("product") || "Not specified" }\nMessage: ${data.get("message") || ""}`;
    const number = window.RM_CONFIG?.business?.whatsapp || "";
    if (/^\d{10,15}$/.test(number)) {
      window.open(
        `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener"
      );
      document.querySelector("#contactStatus").textContent =
        "Your enquiry is ready to send in WhatsApp.";
    } else {
      document.querySelector("#contactStatus").textContent =
        "WhatsApp number is not configured. Please contact the business directly.";
    }
  });
});
