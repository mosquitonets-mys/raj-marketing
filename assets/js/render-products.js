document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("[data-product-grid]");
  if (!grid || !Array.isArray(window.RM_PRODUCTS)) return;
  grid.innerHTML = "";
  window.RM_PRODUCTS.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    const image = document.createElement("img");
    image.src = window.rmUrl ? window.rmUrl(product.image) : product.image;
    image.alt = product.name;
    image.loading = "lazy";
    const body = document.createElement("div");
    body.className = "product-card__body";
    const category = document.createElement("p");
    category.className = "eyebrow";
    category.textContent = product.category;
    const title = document.createElement("h3");
    title.textContent = product.name;
    const description = document.createElement("p");
    description.className = "muted";
    description.textContent = product.description;
    const link = document.createElement("a");
    link.className = "text-link";
    link.href = window.rmUrl
      ? window.rmUrl(`product.html?id=${encodeURIComponent(product.id)}`)
      : `product.html?id=${encodeURIComponent(product.id)}`;
    link.textContent = "View product →";
    body.append(category, title, description, link);
    card.append(image, body);
    grid.append(card);
  });
});
