/**
 * Raj Marketing Mysore — website CRM bridge.
 * Non-visual. Does not change design, layout, colours, or fonts.
 *
 * Forms marked with data-bridge-form="enquiry|dealer|complaint" are captured.
 * Existing public enquiry forms (book, quote, product, city) are treated as enquiries.
 *
 * Set ENDPOINT to the deployed Google Apps Script web app URL.
 * When ENDPOINT is set, submissions are posted to the CRM webhook.
 * WhatsApp always opens with a pre-filled message tagged
 * [Ref: web_direct] or [Ref: utm_source/utm_campaign/utm_content]
 * so the Windows CRM Website Sync parser can ingest every enquiry.
 *
 * Initial customer enquiry forms must not ask for measurements or square feet.
 */
(function () {
  var ENDPOINT = "";
  var WHATSAPP_NUMBER = "919483037385";
  var ENQUIRY_FORM_IDS = {
    bookForm: true,
    quoteForm: true,
    productEnquiryForm: true,
    cityEnquiryForm: true,
    customerEnquiryForm: true
  };

  function val(form, name) {
    if (!form || !form.elements) return "";
    var el = form.elements[name];
    if (!el) return "";
    if (el.length && el[0] && el[0].type === "radio") {
      for (var i = 0; i < el.length; i++) {
        if (el[i].checked) return String(el[i].value || "").trim();
      }
      return "";
    }
    if (el.type === "file") {
      return el.files && el.files[0] ? String(el.files[0].name || "") : "";
    }
    return String(el.value || "").trim();
  }

  function firstVal(form, names) {
    for (var i = 0; i < names.length; i++) {
      var value = val(form, names[i]);
      if (value) return value;
    }
    return "";
  }

  function campaignRef() {
    var params;
    try {
      params = new URLSearchParams(window.location.search || "");
    } catch (err) {
      params = null;
    }
    var source = params ? String(params.get("utm_source") || "").trim() : "";
    var campaign = params ? String(params.get("utm_campaign") || "").trim() : "";
    var content = params ? String(params.get("utm_content") || "").trim() : "";
    if (source || campaign || content) {
      return "[Ref: " + [source, campaign, content].filter(Boolean).join("/") + "]";
    }
    var href = String(window.location.href || "");
    var tagged = /\[Ref:\s*([^\]]+)\]/i.exec(href);
    if (tagged) return "[Ref: " + tagged[1].trim() + "]";
    return "[Ref: web_direct]";
  }

  function formKind(form) {
    if (!form) return "";
    var marked = String(form.getAttribute("data-bridge-form") || "").toLowerCase();
    if (marked === "enquiry" || marked === "dealer" || marked === "complaint") return marked;
    if (form.id && ENQUIRY_FORM_IDS[form.id]) return "enquiry";
    return "";
  }

  function ownsSubmit(form) {
    return String(form.getAttribute("data-bridge-submit") || "").toLowerCase() === "bridge";
  }

  function buildPayload(form, kind) {
    var message = firstVal(form, ["message", "complaint_description"]);
    return {
      form_type: kind,
      name: firstVal(form, ["name", "customerName", "owner_name"]),
      mobile: firstVal(form, ["mobile", "phone"]),
      address: firstVal(form, ["address", "business_address"]),
      city: firstVal(form, ["city"]),
      product: firstVal(form, ["product", "netType", "interested_products"]),
      service: firstVal(form, ["service"]),
      message: message,
      openings: firstVal(form, ["openings", "quantity"]),
      property_type: firstVal(form, ["property_type", "propertyType", "requirement"]),
      timeline: firstVal(form, ["timeline", "date"]),
      campaign_ref: campaignRef(),
      source: "Website-Organic",
      page: window.location.href,
      business_name: firstVal(form, ["business_name"]),
      owner_name: firstVal(form, ["owner_name"]),
      business_address: firstVal(form, ["business_address"]),
      business_category: firstVal(form, ["business_category"]),
      interested_products: firstVal(form, ["interested_products"]),
      installation_date: firstVal(form, ["installation_date"]),
      complaint_description: firstVal(form, ["complaint_description"]),
      photo_name: firstVal(form, ["photo"])
    };
  }

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyBgACyfEFviNwNMsgIHNU0l_9cDnwK8VAA",
    authDomain: "rajmarketingmysore.firebaseapp.com",
    projectId: "rajmarketingmysore",
    storageBucket: "rajmarketingmysore.firebasestorage.app",
    messagingSenderId: "1062070566221",
    appId: "1:1062070566221:web:2df66a004d82f92af28b04"
  };
  var firebaseReady = null;

  function clip(value, max) {
    var text = String(value || "").trim();
    if (text.length > max) text = text.slice(0, max);
    return text;
  }

  function websiteFormType(form, kind) {
    if (kind === "dealer") return "dealer";
    if (kind === "complaint") return "complaint";
    if (!form || !form.id) return "enquiry";
    if (form.id === "bookForm") return "book-now";
    if (form.id === "quoteForm") return "quote";
    if (form.id === "customerEnquiryForm") return "enquiry";
    if (form.id === "productEnquiryForm") return "product-page";
    if (form.id === "cityEnquiryForm") return "town-page";
    return "enquiry";
  }

  function putField(doc, key, value, max) {
    var text = clip(value, max || 1000);
    if (text) doc[key] = text;
  }

  function websiteEnquiryDoc(form, kind) {
    var doc = {
      name: clip(firstVal(form, ["name", "customerName", "owner_name"]), 1000),
      phone: clip(firstVal(form, ["mobile", "phone"]), 20),
      formType: websiteFormType(form, kind),
      page: clip(window.location.pathname || "", 1000)
    };
    putField(doc, "email", firstVal(form, ["email"]));
    putField(doc, "town", firstVal(form, ["city", "town"]));
    putField(doc, "address", firstVal(form, ["address", "business_address"]));
    putField(doc, "product", firstVal(form, ["product", "netType", "interested_products"]));
    putField(doc, "message", firstVal(form, ["message", "complaint_description"]), 2000);
    putField(doc, "preferredDate", firstVal(form, ["date", "installation_date"]));
    return doc;
  }

  function loadFirebase() {
    if (firebaseReady) return firebaseReady;
    firebaseReady = Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
    ]).then(function (mods) {
      var appMod = mods[0];
      var storeMod = mods[1];
      var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      return {
        db: storeMod.getFirestore(app),
        collection: storeMod.collection,
        addDoc: storeMod.addDoc,
        serverTimestamp: storeMod.serverTimestamp
      };
    });
    return firebaseReady;
  }

  function saveWebsiteEnquiry(form, kind) {
    var doc = websiteEnquiryDoc(form, kind);
    if (!doc.name || doc.phone.length < 7 || doc.phone.length > 20) return;
    loadFirebase().then(function (api) {
      doc.createdAt = api.serverTimestamp();
      return api.addDoc(api.collection(api.db, "website_enquiries"), doc);
    }).catch(function () {});
  }

  function send(payload) {
    if (!ENDPOINT) return;
    var body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" }));
    } else if (window.fetch) {
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body, keepalive: true });
    }
  }

  function line(label, value) {
    return label + ": " + (value || "Not specified");
  }

  function whatsappText(payload) {
    var ref = payload.campaign_ref || "[Ref: web_direct]";
    var rows;
    if (payload.form_type === "dealer") {
      rows = [
        "RAJ MARKETING - DEALER REGISTRATION",
        "",
        line("Business Name", payload.business_name),
        line("Owner Name", payload.owner_name),
        line("Mobile Number", payload.mobile),
        line("Business Address", payload.business_address),
        line("Business Category", payload.business_category),
        line("Interested Products", payload.interested_products),
        "",
        ref
      ];
    } else if (payload.form_type === "complaint") {
      rows = [
        "RAJ MARKETING - CUSTOMER COMPLAINT",
        "",
        line("Customer Name", payload.name),
        line("Mobile Number", payload.mobile),
        line("Installation Date", payload.installation_date),
        line("Product Installed", payload.product),
        "",
        "Complaint Description:",
        payload.complaint_description || "Not specified",
        "",
        line("Photo Attachment", payload.photo_name),
        "Please attach the photo in this WhatsApp chat if available.",
        "",
        ref
      ];
    } else {
      rows = [
        "RAJ MARKETING - CUSTOMER ENQUIRY",
        "",
        line("Customer Name", payload.name),
        line("Mobile Number", payload.mobile),
        line("City", payload.city),
        line("Full Installation Address", payload.address),
        line("Required Mosquito Net", payload.product),
        line("Approximate Quantity", payload.openings),
        "",
        ref
      ];
    }
    return rows.join("\n");
  }

  function openWhatsApp(payload) {
    var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(whatsappText(payload));
    window.open(url, "_blank");
  }

  function appendRefToWhatsAppUrl(url) {
    if (!url || typeof url !== "string") return url;
    if (url.indexOf("wa.me/" + WHATSAPP_NUMBER) === -1 && url.indexOf("api.whatsapp.com") === -1) return url;
    var ref = campaignRef();
    if (url.indexOf(encodeURIComponent(ref)) !== -1 || url.indexOf(ref) !== -1) return url;
    try {
      var parsed = new URL(url, window.location.href);
      var text = parsed.searchParams.get("text") || "";
      if (text.indexOf("[Ref:") !== -1) return url;
      parsed.searchParams.set("text", (text ? text + "\n\n" : "") + ref);
      return parsed.toString();
    } catch (err) {
      return url;
    }
  }

  var nativeOpen = window.open;
  window.open = function () {
    var args = Array.prototype.slice.call(arguments);
    if (typeof args[0] === "string") args[0] = appendRefToWhatsAppUrl(args[0]);
    return nativeOpen.apply(window, args);
  };

  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest("a[href*='wa.me/'], a[href*='api.whatsapp.com']") : null;
    if (!link) return;
    var next = appendRefToWhatsAppUrl(link.getAttribute("href"));
    if (next) link.setAttribute("href", next);
  }, true);

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    if (!form || String(form.tagName).toUpperCase() !== "FORM") return;
    var kind = formKind(form);
    if (!kind) return;

    if (typeof form.checkValidity === "function" && !form.checkValidity()) {
      if (ownsSubmit(form)) {
        ev.preventDefault();
        if (typeof form.reportValidity === "function") form.reportValidity();
      }
      return;
    }

    var payload = buildPayload(form, kind);
    if (kind === "dealer") {
      if (!payload.business_name && !payload.mobile) return;
    } else if (!payload.name && !payload.mobile) {
      return;
    }

    try { send(payload); } catch (err) {}
    try { saveWebsiteEnquiry(form, kind); } catch (err) {}

    if (!ownsSubmit(form)) return;

    ev.preventDefault();
    openWhatsApp(payload);
  }, true);
})();
