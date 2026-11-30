/* Replacement renderer for products.html: links to nested product detail route. */
(() => {
"use strict";
const base=String(window.RM_CONFIG?.basePath||"/raj-marketing").replace(/\/$/,"");
const asset=p=>`${base}/${String(p||"").replace(/^\/+/,"")}`;
const detail=id=>`${base}/pages/product-details/product.html?id=${encodeURIComponent(id)}`;
function render(){const grid=document.querySelector("[data-product-grid]");if(!grid)return;const list=Array.isArray(window.RM_PRODUCTS)?window.RM_PRODUCTS:[];
if(!list.length){grid.innerHTML="<p>Product catalogue unavailable. Please contact Raj Marketing Mysore.</p>";return;}
grid.innerHTML=list.map(p=>`<article class="product-card"><img src="${asset(p.image)}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${asset("assets/images/product-placeholder.svg")}'"><div class="product-card__body"><p class="eyebrow">${p.category||"Mosquito net system"}</p><h3>${p.name}</h3><p class="muted">${p.description||""}</p><a class="text-link" href="${detail(p.id)}">View product details →</a></div></article>`).join("");}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render,{once:true});else render();
})();
