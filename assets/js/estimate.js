document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#estimateForm");
  if (!form) return;
  const lines = document.querySelector("#estimateLines");
  const totalSqft = document.querySelector("#totalSqft");
  const totalPrice = document.querySelector("#totalPrice");
  const status = document.querySelector("#estimateStatus");

  function addLine() {
    const row = document.createElement("div");
    row.className = "measurement-row";
    row.innerHTML = ` <label>Product<select name="product" required> <option value="">Choose product</option> ${(window.RM_PRODUCTS || []) .map((p) => `<option value="${p.id}">${p.name}</option>`) .join("")} </select></label> <label>Width (inches)<input name="width" type="number" min="1" step="0.25" required></label> <label>Height (inches)<input name="height" type="number" min="1" step="0.25" required></label> <label>Quantity<input name="quantity" type="number" min="1" step="1" value="1" required></label> <button class="button button--light remove-line" type="button" aria-label="Remove measurement">Remove</button>`;
    row.querySelector(".remove-line").addEventListener("click", () => {
      if (lines.children.length > 1) row.remove();
      calculate();
    });
    row
      .querySelectorAll("input,select")
      .forEach((input) => input.addEventListener("input", calculate));
    lines.append(row);
  }

  function calculate() {
    let sqft = 0;
    let amount = 0;
    let missingRate = false;
    const config = window.RM_CONFIG || {};
    [...lines.children].forEach((row) => {
      const width = Number(row.querySelector('[name="width"]').value);
      const height = Number(row.querySelector('[name="height"]').value);
      const qty = Number(row.querySelector('[name="quantity"]').value);
      const product = row.querySelector('[name="product"]').value;
      if (!width || !height || !qty || !product) return;
      const effectiveWidth =
        width < (config.measurement?.minWidthInches || 24)
          ? (config.measurement?.minWidthFeet || 2) * 12
          : width;
      const area = (effectiveWidth * height * qty) / 144;
      sqft += area;
      const rate = config.pricing?.[product];
      if (typeof rate !== "number" || rate < 0) missingRate = true;
      else amount += area * rate;
    });
    totalSqft.textContent = `${sqft.toFixed(2)} sq.ft.`;
    totalPrice.textContent =
      missingRate || sqft === 0
        ? "Price not configured"
        : `₹${amount.toFixed(2)}`;
    status.textContent = missingRate
      ? "At least one selected product has no confirmed price. Contact us for a quotation."
      : "";
    return { sqft, amount, missingRate };
  }

  document.querySelector("#addMeasurement").addEventListener("click", addLine);
  addLine();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = calculate();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const mobile = String(data.get("mobile") || "").trim();
    if (!name || !/^[6-9]\d{9}$/.test(mobile)) {
      status.textContent =
        "Enter your name and a valid 10-digit Indian mobile number.";
      return;
    }
    const details = [...lines.children].map((row) => ({
      product: row.querySelector('[name="product"]').value,
      width: row.querySelector('[name="width"]').value,
      height: row.querySelector('[name="height"]').value,
      quantity: row.querySelector('[name="quantity"]').value,
    }));
    const summary = details
      .map(
        (item, i) =>
          `${i + 1}. ${item.product}: ${item.width}" × ${item.height}" × Qty ${ item.quantity }`
      )
      .join("\n");
    const message = `Hello Raj Marketing Mysore,\nI would like an estimate.\nName: ${name}\nMobile: ${mobile}\nMeasurements:\n${summary}\nTotal area: ${result.sqft.toFixed( 2 )} sq.ft.\n${ result.missingRate ? "Please provide a quotation; online price is not configured." : `Indicative amount: ₹${result.amount.toFixed(2)}` }`;
    const number = window.RM_CONFIG?.business?.whatsapp || "";
    if (/^\d{10,15}$/.test(number)) {
      window.open(
        `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener"
      );
      status.textContent =
        "Your estimate details are ready to send through WhatsApp.";
    } else {
      status.textContent =
        "WhatsApp is not configured yet. Your measurements are shown above; please configure the business number to send them.";
    }
  });
});
