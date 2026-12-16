
const defaultProducts = [
    {
        id: 1,
        name: "Submariner Date",
        brand: "Rolex",
        price: 185000000,
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600"
    },
    {
        id: 2,
        name: "Speedmaster Moonwatch",
        brand: "Omega",
        price: 125000000,
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600"
    },
    {
        id: 3,
        name: "Nautilus",
        brand: "Patek Philippe",
        price: 850000000,
        image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600"
    },
    {
        id: 4,
        name: "Royal Oak",
        brand: "Audemars Piguet",
        price: 650000000,
        image: "https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=600"
    }
];

let products = JSON.parse(localStorage.getItem("products")) || defaultProducts;
let cart = [];
let currentUser = null;

let users = JSON.parse(localStorage.getItem("users")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];

function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}

function rupiah(value) {
    return "Rp" + Number(value).toLocaleString("id-ID");
}

function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.style.display = "block";
    setTimeout(() => el.style.display = "none", 2500);
}

function renderProducts() {
    const search = document.getElementById("search").value.toLowerCase();
    const category = document.getElementById("category").value;

    const filtered = products.filter(p =>
        (p.name.toLowerCase().includes(search) ||
         p.brand.toLowerCase().includes(search)) &&
        (category === "all" || p.brand === category)
    );

    document.getElementById("productList").innerHTML =
        filtered.map(p => `
        <div class="product">
            <img src="${escapeHTML(p.image)}"
                 alt="${escapeHTML(p.name)}"
                 onerror="this.src='https://placehold.co/600x400/171717/d4af37?text=LUXETIME'">
            <div class="product-info">
                <small>${escapeHTML(p.brand)}</small>
                <h3>${escapeHTML(p.name)}</h3>
                <div class="price">${rupiah(p.price)}</div>
                <button onclick="addToCart(${p.id})">
                    TAMBAH KE KERANJANG
                </button>
            </div>
        </div>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function showLogin() {
    closeModal();
    document.getElementById("loginModal").style.display = "flex";
}

function showRegister() {
    closeModal();
    document.getElementById("registerModal").style.display = "flex";
}

function closeModal() {
    document.querySelectorAll(".modal").forEach(m => {
        m.style.display = "none";
    });
}

function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // DEMO ADMIN - jangan digunakan untuk produksi
    if (email === "admin@luxetime.com" && password === "admin123") {
        currentUser = { name: "Administrator", role: "admin" };
        closeModal();
        showAdmin();
        toast("Login admin berhasil!");
        return;
    }

    const user = users.find(u =>
        u.email === email && u.password === password
    );

    if (!user) {
        alert("Email atau password salah!");
        return;
    }

    currentUser = { ...user, role: "buyer" };
    closeModal();
    toast("Selamat datang, " + user.name);
}

function register() {
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;

    if (!name || !email || !password) {
        alert("Lengkapi semua data!");
        return;
    }

    if (password.length < 6) {
        alert("Password minimal 6 karakter!");
        return;
    }

    if (users.some(u => u.email === email)) {
        alert("Email sudah terdaftar!");
        return;
    }

    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));

    toast("Registrasi berhasil!");
    showLogin();
}

function addToCart(id) {
    if (!currentUser || currentUser.role !== "buyer") {
        alert("Silakan login sebagai pembeli terlebih dahulu!");
        showLogin();
        return;
    }

    const product = products.find(p => p.id === id);
    if (!product) return;

    cart.push(product);
    document.getElementById("cartCount").textContent = cart.length;
    toast("Produk ditambahkan ke keranjang!");
}

function showCart() {
    if (!currentUser || currentUser.role !== "buyer") {
        showLogin();
        return;
    }

    closeModal();

    let total = cart.reduce((sum, p) => sum + p.price, 0);

    document.getElementById("cartItems").innerHTML =
        cart.map((p, i) => `
        <div class="cart-item">
            <span>${escapeHTML(p.name)}</span>
            <span>${rupiah(p.price)}</span>
            <button onclick="removeCart(${i})">Hapus</button>
        </div>
    `).join("") || "<p>Keranjang masih kosong.</p>";

    document.getElementById("total").textContent =
        "Total: " + rupiah(total);

    document.getElementById("cartModal").style.display = "flex";
}

function removeCart(index) {
    cart.splice(index, 1);
    document.getElementById("cartCount").textContent = cart.length;
    showCart();
}

function checkout() {
    if (cart.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const order = {
        id: Date.now(),
        customer: currentUser.name,
        email: currentUser.email,
        items: cart.map(p => p.name),
        total: cart.reduce((sum, p) => sum + p.price, 0),
        status: "Menunggu konfirmasi"
    };

    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));

    cart = [];
    document.getElementById("cartCount").textContent = 0;

    closeModal();
    toast("Pesanan berhasil dibuat!");
}

function showAdmin() {
    if (!currentUser || currentUser.role !== "admin") return;

    closeModal();
    renderAdmin();

    document.getElementById("adminModal").style.display = "flex";
}

function addProduct() {
    const name = document.getElementById("newName").value.trim();
    const brand = document.getElementById("newBrand").value.trim();
    const price = Number(document.getElementById("newPrice").value);
    const image = document.getElementById("newImage").value.trim();

    if (!name || !brand || !price || price < 1 || !image) {
        alert("Lengkapi data produk dengan benar!");
        return;
    }

    products.push({
        id: Date.now(),
        name,
        brand,
        price,
        image
    });

    saveProducts();
    renderProducts();
    renderAdmin();

    document.getElementById("newName").value = "";
    document.getElementById("newBrand").value = "";
    document.getElementById("newPrice").value = "";
    document.getElementById("newImage").value = "";

    toast("Produk berhasil ditambahkan!");
}

function deleteProduct(id) {
    if (!confirm("Hapus produk ini?")) return;

    products = products.filter(p => p.id !== id);
    saveProducts();
    renderProducts();
    renderAdmin();

    toast("Produk berhasil dihapus!");
}

function renderAdmin() {
    document.getElementById("adminProducts").innerHTML =
        products.map(p => `
        <div class="admin-item">
            <span>${escapeHTML(p.brand)} - ${escapeHTML(p.name)}</span>
            <button onclick="deleteProduct(${p.id})">Hapus</button>
        </div>
    `).join("");

    document.getElementById("orders").innerHTML =
        orders.map(o => `
        <div class="admin-item">
            <span>
                ${escapeHTML(o.customer)}<br>
                ${escapeHTML(o.email)}<br>
                ${o.items.map(escapeHTML).join(", ")}<br>
                ${rupiah(o.total)}<br>
                ${escapeHTML(o.status)}
            </span>
        </div>
    `).join("") || "<p>Belum ada pesanan.</p>";
}

renderProducts();
