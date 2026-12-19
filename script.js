// ===================== DATA =====================
const products = [
  { id: 1, name: "Oversize Stussy Tee", category: "Kaos",   price: 89000,  old: 120000, image: "assets/Oversize Stussy Tee.jpg",    tag: "Best Seller", sold: 2, description: "Kaos oversize bergaya streetwear dengan potongan santai untuk aktivitas sehari-hari." },
  { id: 2, name: "Hoodie Essential",    category: "Hoodie", price: 189000, old: 250000, image: "assets/hoodie-gray.jpg",  tag: "Best Seller", sold: 2, description: "Hoodie essential dengan tampilan minimalis dan nyaman dipakai saat cuaca sejuk." },
  { id: 3, name: "T-Shirt Premium",     category: "Kaos",   price: 75000,  old: 100000, image: "assets/Oversize Stussy Tee.jpg",  tag: "Promo",       sold: 2, description: "T-shirt premium bergaya simpel yang mudah dipadukan dengan outfit kasual." },
  { id: 4, name: "Kemeja Oversize",     category: "Kemeja", price: 149000, old: 200000, image: "assets/shirt-cream.jpg",  tag: "",            sold: 2, description: "Kemeja oversize dengan gaya modern untuk tampilan santai maupun semi-formal." },
  { id: 5, name: "Basic White Tee",     category: "Kaos",   price: 79000,  old: 99000,  image: "assets/Basic White Tee.jpg", tag: "New",         sold: 2, description: "Basic white tee serbaguna dengan warna netral untuk koleksi harian." },
  { id: 6, name: "Zip Hoodie",          category: "Hoodie", price: 199000, old: 240000, image: "assets/hoodie-gray.jpg",  tag: "",            sold: 2, description: "Zip hoodie praktis dengan desain resleting untuk gaya streetwear." },
  { id: 7, name: "Casual Linen Shirt",  category: "Kemeja", price: 159000, old: 199000, image: "assets/shirt-cream.jpg",  tag: "New",         sold: 2, description: "Basic white tee serbaguna dengan warna netral untuk koleksi harian." },
  { id: 8, name: "Streetwear Jacket",   category: "Jaket",  price: 229000, old: 279000, image: "assets/Streetwear Jacket.jpg", tag: "Limited",     sold: 2, description: "Jaket streetwear untuk melengkapi tampilan kasual dengan karakter kuat." },
];



const WHATSAPP_NUMBER = "6283832498175";
const CART_KEY = "fashion_cart_v2";
const ORDERS_KEY = "fashion_private_orders_v3";

// ===================== HELPER =====================
const $ = (id) => document.getElementById(id);

const money = (number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number);

const safe = (text) =>
  String(text).replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
  );

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
}

// ===================== STATE =====================
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]")
  .filter(item => products.some(p => p.id === item.id))
  .map(item => ({ ...products.find(p => p.id === item.id), qty: Math.max(1, Number(item.qty) || 1) }));
// Riwayat demo lama yang pernah tampil publik dihapus dari penyimpanan browser.
localStorage.removeItem("fashion_orders_v2");
let orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

const cartTotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

// ===================== RENDER =====================
function productCard(p) {
  return `
    <article class="product">
      <button class="product-image image-open" data-detail="${p.id}" aria-label="Lihat detail ${safe(p.name)}">
        <img src="${p.image}" alt="${safe(p.name)}">
        ${p.tag ? `<span class="tag">${safe(p.tag)}</span>` : ""}
      </button>
      <div class="product-info">
        <h3>${safe(p.name)}</h3>
        <span class="price">${money(p.price)}</span>
        <span class="old-price">${money(p.old)}</span>
        <div class="rating"><span>★</span> 5.0　| Koleksi FASHION</div>
        <button class="outline-btn detail-link" data-detail="${p.id}">Lihat Detail</button>
        <button class="add" data-add="${p.id}">＋　Keranjang</button>
      </div>
    </article>`;
}

function openProductDetail(id) {
  const p = products.find(item => item.id === Number(id));
  if (!p) return;
  $("detailContent").innerHTML = `
    <img class="detail-image" src="${p.image}" alt="${safe(p.name)}">
    <span class="eyebrow">${safe(p.category)}</span>
    <h2>${safe(p.name)}</h2>
    <p class="detail-price">${money(p.price)} <del>${money(p.old)}</del></p>
    <p class="detail-description">${safe(p.description || `Produk ${p.name} dari koleksi FASHION. Cocok untuk gaya kasual sehari-hari. Periksa pilihan ukuran dan warna dengan admin sebelum melakukan pemesanan.`)}</p>
    <p class="muted">Informasi ukuran, warna, dan stok dapat dikonfirmasi kepada admin.</p>
    <button class="black-btn full" data-add="${p.id}" id="detailAdd">＋ Tambahkan ke Keranjang</button>`;
  $("detailDialog").showModal();
}

function renderProducts(category = "Semua", query = "") {
  const filtered = products.filter(
    (p) =>
      (category === "Semua" || p.category === category) &&
      p.name.toLowerCase().includes(query.toLowerCase())
  );

  $("productGrid").innerHTML =
    filtered.map(productCard).join("") || '<p class="muted">Produk tidak ditemukan.</p>';
}

function previewItem(item) {
  return `
    <div class="preview-item">
      <img src="${item.image}" alt="">
      <p><b>${item.name}</b>Ukuran: L | Warna: sesuai foto<br>${money(item.price)} × ${item.qty}</p>
      <button data-remove="${item.id}">×</button>
    </div>`;
}

function drawerItem(item) {
  return `
    <div class="drawer-item">
      <img src="${item.image}" alt="">
      <p>
        <b>${item.name}</b><br>
        ${money(item.price)}<br>
        <span class="qty">
          <button data-qty="${item.id}" data-step="-1">−</button>
          ${item.qty}
          <button data-qty="${item.id}" data-step="1">+</button>
        </span>
      </p>
      <button data-remove="${item.id}">Hapus</button>
    </div>`;
}

function renderCart() {
  $("cartCount").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  $("previewTotal").textContent = money(cartTotal());
  $("drawerTotal").textContent = money(cartTotal());
  $("cartPreview").innerHTML = cart.length
    ? cart.map(previewItem).join("")
    : '<p class="muted">Belum ada produk di keranjang.</p>';
  $("drawerItems").innerHTML = cart.length
    ? cart.map(drawerItem).join("")
    : '<p class="muted">Keranjang masih kosong.</p>';
}

// ===================== KATALOG =====================
const activeCategory = () => document.querySelector(".category.active").dataset.category;

function setActiveCategory(button) {
  document.querySelectorAll(".category").forEach((b) => b.classList.remove("active"));
  button.classList.add("active");
}

document.querySelector(".categories").addEventListener("click", (e) => {
  const button = e.target.closest("[data-category]");
  if (!button) return;
  setActiveCategory(button);
  renderProducts(button.dataset.category, $("searchInput").value);
});

$("searchBtn").onclick = () => renderProducts(activeCategory(), $("searchInput").value.trim());
$("searchInput").addEventListener("input", () => renderProducts(activeCategory(), $("searchInput").value.trim()));

$("searchInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("searchBtn").click();
});

$("showAll").onclick = () => {
  setActiveCategory(document.querySelector('[data-category="Semua"]'));
  renderProducts();
};

// ===================== KERANJANG =====================
function openCart() {
  $("cartDrawer").classList.add("open");
  $("backdrop").classList.add("show");
}

function closeCart() {
  $("cartDrawer").classList.remove("open");
  $("backdrop").classList.remove("show");
}

$("openCart").onclick = openCart;
$("viewCart").onclick = openCart;
$("closeCart").onclick = closeCart;
$("backdrop").onclick = closeCart;

$("productGrid").addEventListener("click", (e) => {
  const detail = e.target.closest("[data-detail]");
  if (detail) { openProductDetail(detail.dataset.detail); return; }
  const button = e.target.closest("[data-add]");
  if (!button) return;

  const product = products.find((p) => p.id === Number(button.dataset.add));
  const item = cart.find((i) => i.id === product.id);

  if (item) item.qty++;
  else cart.push({ ...product, qty: 1 });

  saveCart();
  toast("Produk ditambahkan ke keranjang");
});

document.addEventListener("click", (e) => {
  const detailAdd = e.target.closest("#detailAdd");
  if (detailAdd) {
    const product = products.find(p => p.id === Number(detailAdd.dataset.add));
    const item = cart.find(i => i.id === product.id);
    if (item) item.qty++; else cart.push({ ...product, qty: 1 });
    saveCart(); $("detailDialog").close(); toast("Produk ditambahkan ke keranjang"); return;
  }
  const qtyButton = e.target.closest("[data-qty]");
  if (qtyButton) {
    const item = cart.find((i) => i.id === Number(qtyButton.dataset.qty));
    item.qty += Number(qtyButton.dataset.step);
    if (item.qty < 1) cart = cart.filter((i) => i.id !== item.id);
    saveCart();
  }

  const removeButton = e.target.closest("[data-remove]");
  if (removeButton) {
    cart = cart.filter((i) => i.id !== Number(removeButton.dataset.remove));
    saveCart();
  }
});

// ===================== CHECKOUT =====================
const checkoutDialog = $("checkoutDialog");
const pendingDialog = $("pendingDialog");
function checkout() {
  if (!cart.length) { toast("Keranjang masih kosong"); return; }
  closeCart();
  checkoutDialog.showModal();
}
$("checkoutButton").onclick = checkout;
$("checkoutFromPreview").onclick = checkout;
$("closeDialog").onclick = () => checkoutDialog.close();
$("closeDetail").onclick = () => $("detailDialog").close();
$("closePending").onclick = () => pendingDialog.close();

$("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!cart.length) return;
  const form = e.currentTarget;
  const data = new FormData(form);
  const order = {
    id: "FS-" + Date.now().toString().slice(-8),
    name: data.get("name").trim(),
    phone: data.get("phone").trim(),
    address: data.get("address").trim(),
    product: cart.map(i => `${i.name} x${i.qty}`).join(", "),
    total: cartTotal(),
    payment: data.get("payment"),
    status: "Menunggu Pembayaran",
    date: new Date().toLocaleDateString("id-ID")
  };
  // Ini hanya simulasi front-end. Tidak ada bukti pembayaran atau verifikasi gateway.
  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  cart = [];
  saveCart();
  checkoutDialog.close();
  form.reset();
  $("pendingId").textContent = order.id;
  $("pendingMethod").textContent = order.payment;
  $("pendingTotal").textContent = money(order.total);
  const instructions = {
    "QRIS": "Silakan minta QRIS resmi dari admin toko dan lakukan scan melalui aplikasi pembayaran. Status tetap menunggu verifikasi.",
    "DANA": "Silakan hubungi admin untuk menerima nomor DANA resmi. Jangan kirim uang ke nomor yang tidak terverifikasi.",
    "Transfer BCA": "Hubungi admin untuk memperoleh nomor rekening BCA resmi dan instruksi pembayaran.",
    "Transfer BRI": "Hubungi admin untuk memperoleh nomor rekening BRI resmi dan instruksi pembayaran.",
    "Transfer BNI": "Hubungi admin untuk memperoleh nomor rekening BNI resmi dan instruksi pembayaran.",
    "Transfer Mandiri": "Hubungi admin untuk memperoleh nomor rekening Mandiri resmi dan instruksi pembayaran.",
    "Transfer BSI": "Hubungi admin untuk memperoleh nomor rekening BSI resmi dan instruksi pembayaran."
  };
  $("paymentInstruction").textContent = instructions[order.payment] || "Hubungi admin untuk instruksi pembayaran.";
  pendingDialog.showModal();
});

// ===================== KONTAK =====================
$("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const form = e.currentTarget;
  const data = new FormData(form);
  const name = data.get("name").trim();
  const email = data.get("email").trim();
  const message = data.get("message").trim();

  if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
    $("contactError").textContent = "Mohon isi nama, email yang valid, dan pesan.";
    return;
  }
  $("contactError").textContent = "";

  const text = `Halo Fashion, saya ${name} (${email}).\n\n${message}`;
  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
    "_blank",
    "noopener"
  );

  form.reset();
  toast("Terima kasih! Pesanmu siap dikirim via WhatsApp.");
});

// ===================== START =====================
renderProducts();
renderCart();
renderRecent();
renderOrders();
