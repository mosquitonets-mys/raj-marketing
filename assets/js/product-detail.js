const API_BASE=window.RM_ORDER_API||"https://YOUR-DEPLOYED-ORDER-API.example.com";
const id=new URLSearchParams(location.search).get("id")||"velcro";
const product=window.RM_PRODUCT_DETAILS?.[id],$=x=>document.getElementById(x);
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(n||0);
let variant=null,calc=null;
const discountRate=a=>a>200?.12:a>=150?.10:a>=100?.08:.05;
const asset=p=>`${(window.RM_CONFIG?.basePath||"").replace(/\/$/,"")}/${p.replace(/^\//,"")}`;
function fill(sel,items,val,label){sel.replaceChildren();items.forEach(x=>{const o=document.createElement("option");o.value=val(x);o.textContent=label(x);sel.append(o);});}
function rate(){const m=$("meshSelect").value;if(variant?.rates)return variant.rates[m]??null;if(variant?.rateKey==="mesh")return product.meshes.find(x=>x.id===m)?.rate??null;return variant?.rate??null;}
function gallery(){
 const imgs=(product.images||[]).slice(0,4),thumbs=$("galleryThumbs");let ix=0;
 function show(n){ix=(n+imgs.length)%imgs.length;const im=$("mainProductImage");im.src=asset(imgs[ix]);im.onerror=()=>im.src=asset("assets/images/product-placeholder.svg");im.alt=product.title+" image "+(ix+1);$("galleryCount").textContent=`${ix+1} / ${imgs.length}`;[...thumbs.children].forEach((b,i)=>b.classList.toggle("active",i===ix));}
 imgs.forEach((src,i)=>{const b=document.createElement("button");b.type="button";b.className="gallery-thumb";const im=document.createElement("img");im.src=asset(src);im.alt="View product image "+(i+1);im.onerror=()=>im.src=asset("assets/images/product-placeholder.svg");b.append(im);b.onclick=()=>show(i);thumbs.append(b);});
 $("gallery-prev").onclick=()=>show(ix-1);$("gallery-next").onclick=()=>show(ix+1);show(0);
}
function videos(){(product.videos||["",""]).slice(0,2).forEach((url,i)=>{const c=document.createElement("div");c.className="video-card";if(url&&/^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i.test(url)){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="▶ Watch product video "+(i+1);c.append(a);}else c.innerHTML=`<span class="video-placeholder-icon">▶</span><span>Product video ${i+1}<small>Video link to be added</small></span>`;$("productVideos").append(c);});}
function init(){
 if(!product){$("productRoot").innerHTML='<section class="container section"><h1>Product not found</h1><a href="products.html">Browse products</a></section>';return;}
 $("productCategory").textContent=product.category;$("productName").textContent=product.title;$("productDescription").textContent=product.description;
 product.features.forEach(t=>{const li=document.createElement("li");li.textContent=t;$("productFeatures").append(li);});
 $("productMeta").textContent="Delivery: "+product.delivery;gallery();videos();
 fill($("variantSelect"),product.variants,x=>x.id,x=>x.name);fill($("meshSelect"),product.meshes,x=>x.id,x=>x.name);fill($("colourSelect"),product.colours,x=>x,x=>x);
 $("meshField").hidden=product.meshes.length<2;variant=product.variants[0];
 $("variantSelect").onchange=()=>{variant=product.variants.find(x=>x.id===$("variantSelect").value);calculate();};
 $("meshSelect").onchange=calculate;$("calculateButton").onclick=calculate;
 ["widthInput","heightInput","quantityInput","colourSelect"].forEach(k=>$(k).addEventListener("input",()=>{if(calc)calculate();}));
}
function calculate(){
 const w=Number($("widthInput").value),h=Number($("heightInput").value),q=Number($("quantityInput").value),r=rate();
 const valid=w>0&&h>0&&q>=1&&q<=100&&Number.isInteger(q),ew=w>0&&w<24?24:w,area=valid?ew*h*q/144:0;
 const sub=r!=null&&valid?area*r:0,pct=discountRate(area),disc=sub*pct,total=sub-disc;
 calc={width:w,height:h,effectiveWidth:ew,quantity:q,area,rate:r,subtotal:sub,discountPercent:pct*100,discount:disc,total,colour:$("colourSelect").value,variant:variant?.name,mesh:product.meshes.find(x=>x.id===$("meshSelect").value)?.name,meshId:$("meshSelect").value};
 $("rateDisplay").textContent=r==null?"Quotation required":money(r)+" / sq.ft.";$("areaDisplay").textContent=area.toFixed(2)+" sq.ft.";
 $("subtotalDisplay").textContent=money(sub);$("discountPercent").textContent=`(${Math.round(pct*100)}%)`;$("discountDisplay").textContent="− "+money(disc);$("finalPriceDisplay").textContent=money(total);
 $("continueBooking").disabled=!(valid&&r!=null&&total>0);$("bookingAmount").textContent=money(total);
 $("priceStatus").textContent=r==null?"This configuration requires a confirmed quotation. Online checkout is unavailable.":(w<24?"Width below 24 inches is calculated as 24 inches (2 feet).":"");
 return calc;
}
$("continueBooking").onclick=()=>{calculate();$("bookingSection").hidden=false;$("bookingSection").scrollIntoView({behavior:"smooth"});};
$("bookingForm").onsubmit=async e=>{
 e.preventDefault();if(!calc||calc.rate==null){$("bookingStatus").textContent="Calculate a valid price first.";return;}
 const f=new FormData(e.currentTarget),phone=String(f.get("phone")||"").trim();if(!/^[6-9]\d{9}$/.test(phone)){$("bookingStatus").textContent="Enter a valid 10-digit Indian mobile number.";return;}
 const payload={productId:id,productName:product.title,variantId:variant.id,variant:calc.variant,meshId:calc.meshId,mesh:calc.mesh,colour:calc.colour,widthInches:calc.width,heightInches:calc.height,quantity:calc.quantity,customer:{name:String(f.get("name")).trim(),phone,email:String(f.get("email")||"").trim(),address:String(f.get("address")).trim(),landmark:String(f.get("landmark")||"").trim(),city:String(f.get("city")).trim(),pincode:String(f.get("pincode")).trim(),notes:String(f.get("notes")||"").trim()}};
 const btn=$("payNowButton");btn.disabled=true;btn.textContent="Creating secure payment…";$("bookingStatus").textContent="Connecting to payment service…";
 try{
  const r=await fetch(API_BASE+"/api/orders/create-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}),data=await r.json();if(!r.ok)throw Error(data.message||"Unable to create payment.");
  if(!window.Razorpay)throw Error("Razorpay Checkout did not load.");
  const rz=new Razorpay({key:data.keyId,amount:data.amount,currency:"INR",name:"Raj Marketing Mysore",description:product.title,order_id:data.razorpayOrderId,
   prefill:{name:payload.customer.name,email:payload.customer.email,contact:payload.customer.phone},notes:{orderReference:data.orderReference},theme:{color:"#4a9eff"},
   handler:async p=>{ $("bookingStatus").textContent="Payment received. Verifying securely…";try{
    const vr=await fetch(API_BASE+"/api/orders/verify-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderReference:data.orderReference,razorpay_order_id:p.razorpay_order_id,razorpay_payment_id:p.razorpay_payment_id,razorpay_signature:p.razorpay_signature})});
    const v=await vr.json();if(!vr.ok)throw Error(v.message||"Verification failed.");success(v);
   }catch(err){$("bookingStatus").textContent="Payment verification is pending. Save payment ID "+p.razorpay_payment_id+" and contact Raj Marketing.";console.error(err);}},
   modal:{ondismiss:()=>{btn.disabled=false;btn.textContent="Proceed to secure payment";$("bookingStatus").textContent="Payment window closed. Order is not confirmed until payment succeeds.";}}
  });
  rz.on("payment.failed",()=>{btn.disabled=false;btn.textContent="Try payment again";$("bookingStatus").textContent="Payment failed or cancelled. No paid order was confirmed.";});rz.open();
 }catch(err){$("bookingStatus").textContent=err.message;btn.disabled=false;btn.textContent="Try payment again";console.error(err);}
};
function success(d){
 $("bookingSection").hidden=true;$("order-config-placeholder")?.remove();$("orderSuccess").hidden=false;
 $("successMessage").textContent="Razorpay payment verified. Your order has been recorded.";
 const rows=[["Order number",d.orderNumber],["Payment status","Paid"],["Amount paid",money(d.amount/100)],["Product",product.title],["Delivery city",d.deliveryCity]];
 rows.forEach(([k,v])=>{const row=document.createElement("div");row.className="success-row";const a=document.createElement("span"),b=document.createElement("strong");a.textContent=k;b.textContent=v||"—";row.append(a,b);$("successDetails").append(row);});
 $("deliveryNote").textContent=product.delivery;$("orderSuccess").scrollIntoView({behavior:"smooth"});
}
init();
