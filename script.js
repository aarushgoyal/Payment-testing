const PRODUCTS = [
  { id: "HOODIE", en: "SBS Hoodie", hi: "SBS हुडी", price: 950, sizes: true,
    d_en: "Warm, soft and comfortable hoodie.", d_hi: "गर्म, नरम और आरामदायक हुडी।" },
  { id: "TSHIRT", en: "SBS T-Shirt", hi: "SBS टी-शर्ट", price: 350, sizes: true,
    d_en: "Light cotton T-shirt for every day.", d_hi: "रोज़ पहनने के लिए हल्की कॉटन टी-शर्ट।" },
  { id: "DEMO", en: "Demo", hi: "डेमो", price: 1, sizes: false,
    d_en: "Test product to check that payment works.", d_hi: "पेमेंट चेक करने के लिए टेस्ट प्रोडक्ट।" }
];
let lang = "en";

function t(en, hi) { return `<span class="t" data-en="${en}" data-hi="${hi}">${en}</span>`; }

function setLang(l) {
  lang = l;
  document.documentElement.lang = l === "hi" ? "hi" : "en";
  document.querySelectorAll(".t").forEach(e => e.textContent = e.dataset[l]);
  document.querySelectorAll(".lang button").forEach(b => b.classList.toggle("on", b.dataset.l === l));
}

function showNotice(en, hi) {
  const n = document.getElementById("notice");
  n.innerHTML = t(en, hi); n.hidden = false; setLang(lang);
}

function render() {
  document.querySelectorAll(".shop").forEach(e => e.textContent = CONFIG.SHOP_NAME);
  document.getElementById("email").textContent = CONFIG.EMAIL;
  document.getElementById("email").href = "mailto:" + CONFIG.EMAIL;
  document.getElementById("wa").textContent = CONFIG.WHATSAPP;
  document.getElementById("wa").href = "https://wa.me/91" + CONFIG.WHATSAPP;
  document.getElementById("place").textContent = CONFIG.PLACE;

  const grid = document.getElementById("grid");
  PRODUCTS.forEach(p => {
    const orderId = "ORDER-" + p.id + "-" + Date.now().toString(36).toUpperCase();
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="pic">${p.id === "HOODIE" ? "🧥" : p.id === "TSHIRT" ? "👕" : "🧪"}</div>
      <h3>${t(p.en, p.hi)}</h3>
      <p>${t(p.d_en, p.d_hi)}</p>
      <div class="price">₹${p.price}</div>
      ${p.sizes ? `<label>${t("Size", "साइज़")}
        <select>${["S","M","L","XL"].map(s => `<option>${s}</option>`).join("")}</select>
      </label>` : ""}`;
    const btn = document.createElement("button");
    btn.setAttribute("data-youpi-pay", "");
    btn.setAttribute("data-order-id", orderId);
    btn.setAttribute("data-amount", p.price);
    btn.setAttribute("data-name", CONFIG.SHOP_NAME);
    btn.setAttribute("data-description", p.sizes ? p.en + " (Size S)" : p.en);
    btn.setAttribute("data-success-url", new URL("success.html", location.href).href);
    btn.setAttribute("data-failed-url", new URL("failed.html", location.href).href);
    btn.setAttribute("data-expired-url", new URL("expired.html", location.href).href);
    btn.setAttribute("data-cancelled-url", new URL("cancelled.html", location.href).href);
    btn.textContent = "Pay ₹" + p.price;
    if (p.sizes) card.querySelector("select").addEventListener("change", e =>
      btn.setAttribute("data-description", p.en + " (Size " + e.target.value + ")"));
    card.appendChild(btn);
    grid.appendChild(card);
  });

  // Loads the payment script (same as the <script src="PAYMENT_HOST/youpi.js" data-youpi-key="..."> tag)
  const s = document.createElement("script");
  s.src = CONFIG.PAYMENT_HOST + "/youpi.js";
  s.setAttribute("data-youpi-key", CONFIG.MERCHANT_ID);
  s.onerror = () => showNotice("Payment system is not reachable right now. Please contact us on WhatsApp.",
                               "पेमेंट सिस्टम अभी उपलब्ध नहीं है। कृपया WhatsApp पर संपर्क करें।");
  document.body.appendChild(s);
}

// These events only change what the page SHOWS. They never unlock anything.
document.addEventListener("youpi:payment:success", () =>
  showNotice("Payment received. We will check it and contact you by email or WhatsApp.",
             "पेमेंट मिल गया। हम जाँच कर ईमेल या WhatsApp पर संपर्क करेंगे।"));
document.addEventListener("youpi:payment:cancelled", () =>
  showNotice("Payment was cancelled. You can try again.", "पेमेंट रद्द हुआ। आप फिर कोशिश कर सकते हैं।"));

document.querySelectorAll(".lang button").forEach(b => b.onclick = () => setLang(b.dataset.l));
render();
setLang("en");
