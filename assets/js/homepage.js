(() => {
"use strict";
const base=String(window.RM_CONFIG?.basePath||"/raj-marketing").replace(/\/$/,"");
const asset=p=>`${base}/${String(p||"").replace(/^\/+/,"")}`;
const detail=id=>`${base}/pages/product-details/product.html?id=${encodeURIComponent(id)}`;
function render(){const grid=document.getElementById("homeProductGrid");if(!grid)return;const list=Array.isArray(window.RM_PRODUCTS)?window.RM_PRODUCTS:[];
if(!list.length){grid.innerHTML="<p>Product catalogue is temporarily unavailable. Please contact Raj Marketing Mysore.</p>";return;}
grid.innerHTML=list.map(p=>`<article class="rm-card"><a href="${detail(p.id)}"><img src="${asset(p.image)}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${asset("assets/images/product-placeholder.svg")}'"></a><div class="rm-card__body"><small>${p.category||"Mosquito net system"}</small><h3>${p.name}</h3><p>${p.description||"Made-to-measure mosquito-net option. Contact us to confirm the suitable configuration."}</p><a class="rm-card__link" href="${detail(p.id)}">View product details →</a></div></article>`).join("");}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render,{once:true});else render();
})();
