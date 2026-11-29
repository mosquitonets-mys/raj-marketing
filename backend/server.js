import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import dotenv from "dotenv";
import Razorpay from "razorpay";
import admin from "firebase-admin";
dotenv.config();
const app=express();
app.use(cors({origin:(process.env.ALLOWED_ORIGIN||"").split(",").map(x=>x.trim()),methods:["GET","POST"],allowedHeaders:["Content-Type"]}));
app.use(express.json({limit:"30kb"}));
const must=["RAZORPAY_KEY_ID","RAZORPAY_KEY_SECRET","FIREBASE_SERVICE_ACCOUNT_JSON"];
for(const k of must)if(!process.env[k])console.warn("Missing environment variable:",k);
const rz=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
const svc=process.env.FIREBASE_SERVICE_ACCOUNT_JSON?JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON):null;
if(svc&&!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(svc)});
const db=admin.apps.length?admin.firestore():null;
const names={velcro:"Velcro Mosquito Net System",aluminium:"Aluminium Frame Mosquito Net System",pleated:"Pleated Mosquito Nets","single-door":"Single Mesh Door","double-door":"Double Mesh Door",foldable:"Foldable Mesh Door",sliding:"Sliding Mosquito Nets",openable:"Openable Mosquito Nets"};
const rates={velcro:{economic:60,"saint-gobain":70},aluminium:{regular:{black:200,bright:220},woodgrain:{black:300,bright:320}},pleated:{single:470,double:590,"woodgrain-economic":380},"single-door":{"single-door":360},"double-door":{"double-door":380},foldable:{foldable:400}};
const delivery={velcro:"Approximately 2 days after confirmation.",aluminium:"Approximately 3 days; depends on quantity and production schedule.",pleated:"Approximately 3 days after factory booking; subject to dispatch and quantity."};
const clean=(v,n=500)=>String(v??"").trim().slice(0,n);
function price(p){if(p.productId==="velcro")return rates.velcro[p.meshId]??null;if(p.productId==="aluminium")return rates.aluminium[p.variantId]?.[p.meshId]??null;if(p.productId==="pleated")return rates.pleated[p.variantId]??null;if(["single-door","double-door","foldable"].includes(p.productId))return rates[p.productId][p.variantId]??null;return null;}
function discount(a){return a>200?.12:a>=150?.10:a>=100?.08:.05;}
function calculate(p){const w=Number(p.widthInches),h=Number(p.heightInches),q=Number(p.quantity);if(!(w>0&&h>0&&w<=240&&h<=240&&Number.isInteger(q)&&q>=1&&q<=100))throw Error("Invalid measurements or quantity.");const ew=w<24?24:w,area=ew*h*q/144,r=price(p);if(r==null)throw Error("This product configuration needs a confirmed quotation; online checkout is unavailable.");const subtotal=area*r,pct=discount(area),disc=subtotal*pct,total=Math.round((subtotal-disc)*100)/100;return{width:w,height:h,effectiveWidth:ew,quantity:q,area,rate:r,subtotal,discountPercent:pct,discount:disc,total};}
function customer(c){const phone=clean(c?.phone,10),pin=clean(c?.pincode,6),name=clean(c?.name,100),address=clean(c?.address,500),city=clean(c?.city,100);if(!/^[6-9]\d{9}$/.test(phone))throw Error("Enter a valid Indian mobile number.");if(!/^\d{6}$/.test(pin))throw Error("Enter a valid PIN code.");if(!name||!address||!city)throw Error("Name, address and city are required.");return{name,phone,email:clean(c.email,150),address,landmark:clean(c.landmark,150),city,pincode:pin,notes:clean(c.notes,500)};}
async function whatsapp(order){
 const token=process.env.WHATSAPP_TOKEN,id=process.env.WHATSAPP_PHONE_NUMBER_ID,template=process.env.WHATSAPP_TEMPLATE_NAME;
 if(!token||!id||!template)return false;
 const body={messaging_product:"whatsapp",to:"91"+order.customer.phone,type:"template",template:{name:template,language:{code:process.env.WHATSAPP_TEMPLATE_LANGUAGE||"en"},components:[{type:"body",parameters:[
 {type:"text",text:order.customer.name},{type:"text",text:order.orderNumber},{type:"text",text:order.productName},{type:"text",text:"₹"+(order.amountPaise/100).toFixed(2)},{type:"text",text:order.deliveryEstimate||"To be confirmed"}]}]}};
 const r=await fetch(`https://graph.facebook.com/v20.0/${id}/messages`,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(body)});if(!r.ok)console.error("WhatsApp API error",await r.text());return r.ok;
}
app.get("/health",(req,res)=>res.json({ok:true,service:"Raj Marketing order API"}));
app.post("/api/orders/create-payment",async(req,res)=>{try{
 if(!db)throw Error("Order database is not configured.");const p=req.body||{},c=customer(p.customer);
 if(!names[p.productId]||names[p.productId]!==p.productName)throw Error("Invalid product.");
 const m=calculate(p),ref="RM-"+Date.now()+"-"+crypto.randomBytes(3).toString("hex").toUpperCase(),orderNo="RM"+Date.now().toString().slice(-8),paise=Math.round(m.total*100);
 const order=await rz.orders.create({amount:paise,currency:"INR",receipt:ref,notes:{orderReference:ref,orderNumber:orderNo}});
 await db.collection("pendingOrders").doc(ref).set({orderReference:ref,orderNumber:orderNo,razorpayOrderId:order.id,customer:c,productId:p.productId,productName:names[p.productId],variant:clean(p.variant,100),mesh:clean(p.mesh,100),colour:clean(p.colour,60),measurements:m,amountPaise:paise,currency:"INR",paymentStatus:"created",orderStatus:"awaiting_payment",deliveryEstimate:delivery[p.productId]||"To be confirmed after measurement verification.",createdAt:admin.firestore.FieldValue.serverTimestamp()});
 res.json({keyId:process.env.RAZORPAY_KEY_ID,razorpayOrderId:order.id,orderReference:ref,amount:paise,currency:"INR"});
 }catch(e){console.error(e);res.status(400).json({message:e.message||"Unable to create payment."});}});
app.post("/api/orders/verify-payment",async(req,res)=>{try{
 if(!db)throw Error("Order database is not configured.");const {orderReference,razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body||{};
 if(!orderReference||!razorpay_order_id||!razorpay_payment_id||!razorpay_signature)throw Error("Payment verification data is incomplete.");
 const ref=db.collection("pendingOrders").doc(clean(orderReference,100)),snap=await ref.get();if(!snap.exists)throw Error("Order not found.");const p=snap.data();
 if(p.razorpayOrderId!==razorpay_order_id)throw Error("Payment order mismatch.");
 if(p.paymentStatus==="paid")return res.json({orderNumber:p.orderNumber,amount:p.amountPaise,deliveryCity:p.customer.city,alreadyProcessed:true});
 const expected=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET).update(razorpay_order_id+"|"+razorpay_payment_id).digest("hex"),a=Buffer.from(expected),b=Buffer.from(String(razorpay_signature));
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b))throw Error("Razorpay signature verification failed.");
 const payment=await rz.payments.fetch(razorpay_payment_id);if(payment.status!=="captured"||payment.order_id!==razorpay_order_id||payment.amount!==p.amountPaise)throw Error("Payment is not captured or amount does not match.");
 const final={...p,paymentStatus:"paid",orderStatus:"confirmed",razorpayPaymentId:razorpay_payment_id,paidAt:admin.firestore.FieldValue.serverTimestamp()};
 await db.collection("orders").doc(orderReference).set(final);await ref.update({paymentStatus:"paid",orderStatus:"confirmed",razorpayPaymentId:razorpay_payment_id,paidAt:admin.firestore.FieldValue.serverTimestamp()});
 let sent=false;try{sent=await whatsapp(final);}catch(e){console.error("WhatsApp send failed",e);}
 res.json({orderNumber:p.orderNumber,amount:p.amountPaise,deliveryCity:p.customer.city,deliveryEstimate:p.deliveryEstimate,whatsappSent:sent});
 }catch(e){console.error(e);res.status(400).json({message:e.message||"Payment verification failed."});}});
app.listen(Number(process.env.PORT||8080),()=>console.log("Raj Marketing order API started."));
