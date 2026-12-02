// ==========================================
// DATABASE LOCAL STORAGE
// ==========================================

const DB_KEY = 'ecommerce_futsal_js_v1';
const ADMIN = {
    nama: 'Administrator',
    email: 'admin@ecommerce.test',
    password: 'admin123',
    role: 'admin'
};

const seedProducts = [
    {
        id: 1,
        nama: 'Jersey Futsal',
        kategori: 'Pakaian',
        deskripsi: 'Jersey futsal bahan dry-fit nyaman dipakai.',
        harga: 85000,
        stok: 25,
        supplier: 'Sportindo Supply',
        ikon: '👕'
    },
    {
        id: 2,
        nama: 'Bola Futsal Size 4',
        kategori: 'Bola',
        deskripsi: 'Bola futsal untuk latihan dan pertandingan.',
        harga: 175000,
        stok: 15,
        supplier: 'Bola Jaya',
        ikon: '⚽'
    },
    {
        id: 3,
        nama: 'Kaos Kaki Futsal',
        kategori: 'Aksesori',
        deskripsi: 'Kaos kaki olahraga panjang dan nyaman.',
        harga: 25000,
        stok: 40,
        supplier: 'Sportindo Supply',
        ikon: '🧦'
    },
    {
        id: 4,
        nama: 'Shin Guard',
        kategori: 'Pelindung',
        deskripsi: 'Pelindung tulang kering saat bermain.',
        harga: 45000,
        stok: 20,
        supplier: 'Bola Jaya',
        ikon: '🦵'
    },
    {
        id: 5,
        nama: 'Sepatu Futsal',
        kategori: 'Sepatu',
        deskripsi: 'Sepatu futsal outsole non-marking.',
        harga: 325000,
        stok: 10,
        supplier: 'Sportindo Supply',
        ikon: '👟'
    }
];

function saveDB(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}
function loadDB() {
    let data = JSON.parse(localStorage.getItem(DB_KEY) || 'null');

    if (!data) {
        data = {
            users: [],
            products: seedProducts,
            suppliers: ['Sportindo Supply', 'Bola Jaya'],
            orders: [],
            nextId: 6,
            reviews: []
        };
    }

    if (!Array.isArray(data.users)) {
        data.users = [];
    }

    if (!Array.isArray(data.products)) {
        data.products = seedProducts;
    }

    if (!Array.isArray(data.suppliers)) {
        data.suppliers = ['Sportindo Supply', 'Bola Jaya'];
    }

    if (!Array.isArray(data.orders)) {
        data.orders = [];
    }

    if (!Array.isArray(data.reviews)) {
        data.reviews = [];
    }

    if (!Array.isArray(data.returnRequests)) {
        data.returnRequests = [];
    }

    // Pastikan akun admin selalu tersedia
    let adminAda = data.users.some(user =>
        user.email.toLowerCase() === ADMIN.email
    );

    if (!adminAda) {
        data.users.push(ADMIN);
    }

    saveDB(data);
    return data;
}

// ==========================================
// FUNGSI UMUM
// ==========================================

function money(number) {
    return 'Rp ' + Number(number).toLocaleString('id-ID');
}

function esc(text) {
    return String(text ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function current() {
    return JSON.parse(sessionStorage.getItem('ecomUser') || 'null');
}

function setCurrent(user) {
    sessionStorage.setItem('ecomUser', JSON.stringify(user));
}

function logout() {
    sessionStorage.removeItem('ecomUser');
    location.href = 'halaman-utama.html';
}

function notice(message, error = false) {
    let element = document.getElementById('notice');

    if (element) {
        element.innerHTML = `
            <div class="alert ${error ? 'error' : ''}">
                ${esc(message)}
            </div>
        `;
    }
}

function requireRole(role) {
    let user = current();

    if (!user || user.role !== role) {
        location.href = 'login-e-commerce.html';
        return false;
    }

    return true;
}


// ==========================================
// NAVIGASI
// ==========================================

function nav() {
    let user = current();
    let element = document.getElementById('nav');

    if (!element) return;

    if (user) {
        element.innerHTML = `
            ${
                user.role === 'admin'
                ? `
                    <a href="dashboard-admin.html">Dashboard</a>
                    <a href="halaman-utama.html">Toko</a>
                `
                : `
                    <a href="halaman-utama.html">Beranda</a>
                    <a href="keranjang-customer.html">Keranjang</a>
                    <a href="riwayat-customer.html">Pesanan Saya</a>
                `
            }

            <span>${esc(user.nama)}</span>

            <a href="#" onclick="logout(); return false">
                Keluar
            </a>
        `;
    } else {
        element.innerHTML = `
            <a href="login-e-commerce.html">Login</a>
            <a href="daftar-customer.html">Daftar</a>
        `;
    }
}


// ==========================================
// LOGIN CUSTOMER DAN ADMIN
// ==========================================

function loginPage() {
    let form = document.getElementById('loginForm');

    if (!form) return;

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        let data = loadDB();

        let email = form.querySelector('[name="email"]').value
            .trim().toLowerCase();

        let password = form.querySelector('[name="password"]').value;

        let user = data.users.find(item =>
            item.email.toLowerCase() === email &&
            item.password === password
        );

        if (!user) {
            notice('Email atau password salah!', true);
            return;
        }

        setCurrent({
            nama: user.nama,
            email: user.email,
            role: user.role
        });

        if (user.role === 'admin') {
            location.href = 'dashboard-admin.html';
        } else {
            location.href = 'halaman-utama.html';
        }
    });
}


// ==========================================
// PENDAFTARAN CUSTOMER
// ==========================================

function registerPage() {
    let form = document.getElementById('registerForm');

    if (!form) return;

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        let data = loadDB();

        let nama = form.nama.value.trim();
        let email = form.email.value.trim().toLowerCase();
        let password = form.password.value;

        if (password.length < 6) {
            notice('Password minimal 6 karakter.', true);
            return;
        }

        if (data.users.some(user => user.email.toLowerCase() === email)) {
            notice('Email sudah digunakan.', true);
            return;
        }

        data.users.push({
            nama: nama,
            email: email,
            password: password,
            role: 'customer'
        });

        saveDB(data);

        notice('Pendaftaran berhasil. Silakan login.');

        setTimeout(() => {
            location.href = 'login-e-commerce.html';
        }, 700);
    });
}


// ==========================================
// MENAMPILKAN PRODUK
// ==========================================

function renderProducts() {
    let root = document.getElementById('products');

    if (!root) return;

    let data = loadDB();
    let user = current();

    root.innerHTML = data.products.map(product => `
        <article class="card">

           <div class="product-image">
    ${
        product.gambar
        ? `<img src="${product.gambar}" alt="${esc(product.nama)}">`
        : `<span>${product.ikon || '⚽'}</span>`
    }
</div>

            <h3>${esc(product.nama)}</h3>

            <p class="muted">
                ${esc(product.kategori)} · Stok: ${product.stok}
            </p>

            <p>${esc(product.deskripsi)}</p>

            <p class="price">
                ${money(product.harga)}
            </p>

            ${
                user?.role === 'customer'
                ? `
                    <form class="addCart" data-id="${product.id}">
                        <div class="inline">

                            <input
                                type="number"
                                name="qty"
                                value="1"
                                min="1"
                                max="${product.stok}"
                                ${product.stok < 1 ? 'disabled' : ''}
                            >

                            <button ${product.stok < 1 ? 'disabled' : ''}>
                                Tambah
                            </button>

                        </div>
                    </form>
                `
                : !user
                ? `
                    <a class="btn light" href="login-e-commerce.html">
                        Login untuk membeli
                    </a>
                `
                : ''
            }

        </article>
    `).join('');

    root.querySelectorAll('.addCart').forEach(form => {
        form.addEventListener('submit', function(event) {
            event.preventDefault();

            let id = Number(form.dataset.id);
            let qty = Number(form.qty.value);

            let cart = JSON.parse(
                sessionStorage.getItem('ecomCart') || '{}'
            );

            cart[id] = (cart[id] || 0) + qty;

            sessionStorage.setItem('ecomCart', JSON.stringify(cart));

            notice('Produk berhasil dimasukkan ke keranjang.');
        });
    });
}


// ==========================================
// KERANJANG DAN CHECKOUT
// ==========================================

function renderCart() {
    if (!requireRole('customer')) return;

    let root = document.getElementById('cartContent');
    if (!root) return;

    let data = loadDB();

    let cart = JSON.parse(
        sessionStorage.getItem('ecomCart') || '{}'
    );

    let items = data.products.filter(product => cart[product.id]);

    if (!items.length) {
        root.innerHTML = `
            <div class="empty">
                Keranjang masih kosong.
                <a href="halaman-utama.html">Belanja sekarang</a>
            </div>
        `;
        return;
    }

    // Pilihan jasa pengiriman
    const pengiriman = {
        'JNE': { ongkir: 15000, estimasi: '2-3 hari' },
        'J&T Express': { ongkir: 12000, estimasi: '2-4 hari' },
        'SiCepat': { ongkir: 13000, estimasi: '2-3 hari' },
        'AnterAja': { ongkir: 10000, estimasi: '3-5 hari' },
        'POS Indonesia': { ongkir: 14000, estimasi: '3-5 hari' }
    };

    let totalBarang = items.reduce((total, product) => {
        return total + (cart[product.id] * product.harga);
    }, 0);

    root.innerHTML = `
        <div class="table-wrap">
            <table>
                <tr>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Jumlah</th>
                    <th>Subtotal</th>
                </tr>

                ${items.map(product => `
                    <tr>
                        <td>${esc(product.nama)}</td>
                        <td>${money(product.harga)}</td>
                        <td>${cart[product.id]}</td>
                        <td>${money(cart[product.id] * product.harga)}</td>
                    </tr>
                `).join('')}
            </table>
        </div>

        <form id="checkoutForm" class="panel" style="margin-top:18px">

            <h3>Alamat Pengiriman</h3>

            <label>Alamat Lengkap</label>
            <textarea name="alamat" rows="3"
                placeholder="Masukkan alamat lengkap..."
                required></textarea>

            <h3>Pilih Jasa Pengiriman</h3>

            <label>Jasa Pengiriman</label>

            <select name="pengiriman" id="pilihPengiriman" required>
                <option value="">-- Pilih Kurir --</option>

                ${Object.entries(pengiriman).map(([nama, info]) => `
                    <option value="${nama}" data-ongkir="${info.ongkir}">
                        ${nama} - ${money(info.ongkir)}
                    </option>
                `).join('')}
            </select>

            <p id="estimasiPengiriman">
                Pilih jasa pengiriman terlebih dahulu.
            </p>

            <hr>

            <p>Total Belanja: <strong>${money(totalBarang)}</strong></p>

            <p>Ongkos Kirim:
                <strong id="biayaOngkir">${money(0)}</strong>
            </p>

            <h3>Total Pembayaran:
                <strong id="totalPembayaran">${money(totalBarang)}</strong>
            </h3>

            <button type="submit">Buat Pesanan</button>

        </form>
    `;

    let form = document.getElementById('checkoutForm');
    let select = document.getElementById('pilihPengiriman');

    // Menghitung ongkir otomatis
    select.addEventListener('change', function() {
        let namaKurir = this.value;
        let ongkir = pengiriman[namaKurir]?.ongkir || 0;

        document.getElementById('biayaOngkir').textContent =
            money(ongkir);

        document.getElementById('totalPembayaran').textContent =
            money(totalBarang + ongkir);

        document.getElementById('estimasiPengiriman').textContent =
            namaKurir
                ? 'Estimasi pengiriman: ' + pengiriman[namaKurir].estimasi
                : 'Pilih jasa pengiriman terlebih dahulu.';
    });

    // Proses checkout
    form.addEventListener('submit', function(event) {
        event.preventDefault();

        let alamat = form.alamat.value.trim();
        let namaKurir = select.value;

        if (!namaKurir) {
            alert('Silakan pilih jasa pengiriman!');
            return;
        }

        if (!alamat) {
            alert('Alamat pengiriman wajib diisi!');
            return;
        }

        let db = loadDB();

        // Memeriksa stok produk
        for (let product of items) {
            let productDB = db.products.find(
                item => item.id === product.id
            );

            if (!productDB || productDB.stok < cart[product.id]) {
                alert('Stok ' + product.nama + ' tidak mencukupi!');
                return;
            }
        }

        let detail = items.map(product => ({
            productId: product.id,
            nama: product.nama,
            jumlah: cart[product.id],
            harga: product.harga
        }));

        let ongkir = pengiriman[namaKurir].ongkir;
        let total = totalBarang + ongkir;

        // Mengurangi stok produk
        items.forEach(product => {
            let productDB = db.products.find(
                item => item.id === product.id
            );

            productDB.stok -= cart[product.id];
        });

        // Menyimpan pesanan
        db.orders.push({
            id: Date.now(),
            customer: current().email,
            nama: current().nama,
            alamat: alamat,
            items: detail,
            jasaPengiriman: namaKurir,
            ongkir: ongkir,
            estimasiPengiriman: pengiriman[namaKurir].estimasi,
            totalBarang: totalBarang,
            total: total,
            status: 'Menunggu',
            tanggal: new Date().toLocaleString('id-ID')
        });

        saveDB(db);

        sessionStorage.removeItem('ecomCart');

        alert('Pesanan berhasil dibuat!');

        location.href = 'riwayat-customer.html';
    });
}


// ==========================================
// RIWAYAT PESANAN CUSTOMER
// ==========================================


function renderHistory() {
    if (!requireRole('customer')) return;

    let root = document.getElementById('historyContent');
    if (!root) return;

    let orders = loadDB().orders
        .filter(order => order.customer === current().email)
        .reverse();

    root.innerHTML = orders.length
        ? `
            <div class="table-wrap">
                <table>
                    <tr>
                        <th>Pesanan</th>
                        <th>Tanggal</th>
                        <th>Produk</th>
                        <th>Pengiriman</th>
                        <th>Ongkir</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>

                    ${orders.map(order => `
                        <tr>
                            <td>#${order.id}</td>

                            <td>${esc(order.tanggal)}</td>

                            <td>
                                ${order.items.map(item =>
                                    `${esc(item.nama)} × ${item.jumlah}`
                                ).join('<br>')}
                            </td>

                            <td>
                                ${esc(order.jasaPengiriman || 'Belum tersedia')}
                                <br>
                                <small>
                                    Estimasi:
                                    ${esc(order.estimasiPengiriman || '-')}
                                </small>
                            </td>

                            <td>${money(order.ongkir || 0)}</td>

                            <td>${money(order.total)}</td>

                            <td>
                                <span class="badge">
                                    ${esc(order.status)}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </table>
            </div>
        `
        : `
            <div class="empty">
                Belum ada pesanan.
            </div>
        `;
}


// ==========================================
// DASHBOARD ADMIN
// ==========================================

function adminDashboard() {
    if (!requireRole('admin')) return;

    let data = loadDB();

    document.getElementById('statProducts').textContent =
        data.products.length;

    document.getElementById('statStock').textContent =
        data.products.reduce((total, product) =>
            total + product.stok, 0
        );

    document.getElementById('statOrders').textContent =
        data.orders.length;

    document.getElementById('statWaiting').textContent =
        data.orders.filter(order =>
            order.status === 'Menunggu'
        ).length;

    renderAdminProducts();
    renderAdminOrders();
    renderSupplierList();
    renderAdminReturns();
}


// ==========================================
// KELOLA PRODUK ADMIN
// ==========================================

function renderAdminProducts() {
    let root = document.getElementById('adminProducts');

    if (!root) return;

    let data = loadDB();

    root.innerHTML = `
        <div class="table-wrap">

            <table>
                <tr>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Stok</th>
                    <th>Supplier</th>
                    <th>Aksi</th>
                </tr>

                ${data.products.map(product => `
                    <tr>

                        <td>
                            ${esc(product.nama)}
                            <br>
                            <small>${esc(product.kategori)}</small>
                        </td>

                        <td>${money(product.harga)}</td>

                        <td>${product.stok}</td>

                        <td>${esc(product.supplier)}</td>

                        <td>

                            <div class="actions">

                                <button class="light"
                                    onclick="editProduct(${product.id})">
                                    Edit
                                </button>

                                <button class="danger"
                                    onclick="deleteProduct(${product.id})">
                                    Hapus
                                </button>

                            </div>

                            <form class="stockForm" data-id="${product.id}">

                                <div class="inline">

                                    <input
                                        name="qty"
                                        type="number"
                                        min="1"
                                        placeholder="+ stok"
                                        required
                                    >

                                    <button>Stok Masuk</button>

                                </div>

                            </form>

                        </td>
                    </tr>
                `).join('')}

            </table>
        </div>
    `;

    root.querySelectorAll('.stockForm').forEach(form => {
        form.addEventListener('submit', function(event) {
            event.preventDefault();

            let db = loadDB();

            let product = db.products.find(item =>
                item.id === Number(form.dataset.id)
            );

            product.stok += Number(form.qty.value);

            saveDB(db);

            adminDashboard();
        });
    });
}


// ==========================================
// EDIT PRODUK
// ==========================================

function editProduct(id) {
    let data = loadDB();

    let product = data.products.find(item => item.id === id);

    if (!product) return;

    let form = document.getElementById('productForm');

    form.elements.namedItem('id').value = product.id;
    form.nama.value = product.nama;
    form.kategori.value = product.kategori;
    form.harga.value = product.harga;
    form.stok.value = product.stok;
    form.supplier.value = product.supplier;
    form.deskripsi.value = product.deskripsi;

    document.getElementById('productFormTitle').textContent =
        'Edit Produk';

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


// ==========================================
// HAPUS PRODUK
// ==========================================

function deleteProduct(id) {
    if (!confirm('Hapus produk ini?')) return;

    let data = loadDB();

    data.products = data.products.filter(product =>
        product.id !== id
    );

    saveDB(data);

    adminDashboard();
}


// ==========================================
// TAMBAH DAN SIMPAN PRODUK
// ==========================================

function productForm() {
    let form = document.getElementById('productForm');

    if (!form) return;

    let inputGambar = form.querySelector('[name="gambar"]');
    let preview = document.getElementById('previewGambar');

    // Menampilkan preview foto sebelum disimpan
    if (inputGambar) {
        inputGambar.addEventListener('change', function() {
            let file = this.files[0];

            if (!file) return;

            if (!file.type.startsWith('image/')) {
                alert('File harus berupa gambar!');
                this.value = '';
                return;
            }

            if (file.size > 1.5 * 1024 * 1024) {
                alert('Ukuran foto maksimal 1,5 MB!');
                this.value = '';
                return;
            }

            let reader = new FileReader();

            reader.onload = function(event) {
                preview.src = event.target.result;
                preview.style.display = 'block';
            };

            reader.readAsDataURL(file);
        });
    }

    // Menyimpan produk
    form.addEventListener('submit', function(event) {
        event.preventDefault();

        let data = loadDB();

        let id = Number(
            form.elements.namedItem('id').value
        );

        let produkLama = data.products.find(
            item => item.id === id
        );

        let simpanProduk = function(gambar) {
            let product = {
                id: id || data.nextId++,
                nama: form.nama.value.trim(),
                kategori: form.kategori.value.trim(),
                harga: Number(form.harga.value),
                stok: Number(form.stok.value),
                supplier: form.supplier.value,
                deskripsi: form.deskripsi.value.trim(),
                ikon: '⚽',
                gambar: gambar
            };

            if (id) {
                let index = data.products.findIndex(
                    item => item.id === id
                );

                data.products[index] = product;
            } else {
                data.products.push(product);
            }

            try {
                saveDB(data);
                form.reset();

                if (preview) {
                    preview.src = '';
                    preview.style.display = 'none';
                }

                document.getElementById(
                    'productFormTitle'
                ).textContent = 'Tambah Produk';

                adminDashboard();

                notice('Produk berhasil disimpan!');
            } catch (error) {
                alert(
                    'Penyimpanan gagal. Ukuran foto mungkin terlalu besar.'
                );
            }
        };

        let file = inputGambar?.files[0];

        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('File harus berupa gambar!');
                return;
            }

            if (file.size > 1.5 * 1024 * 1024) {
                alert('Ukuran foto maksimal 1,5 MB!');
                return;
            }

            let reader = new FileReader();

            reader.onload = function(event) {
                simpanProduk(event.target.result);
            };

            reader.readAsDataURL(file);

        } else {
            // Jika edit produk tanpa mengganti foto,
            // foto lama tetap digunakan.
            simpanProduk(produkLama?.gambar || '');
        }
    });
}
// ==========================================
// KELOLA PESANAN ADMIN
// ==========================================


function renderAdminOrders() {
    let root = document.getElementById('adminOrders');

    if (!root) return;

    let data = loadDB();

    root.innerHTML = data.orders.length
        ? `
            <div class="table-wrap">
                <table>
                    <tr>
                        <th>Pesanan / Customer</th>
                        <th>Alamat</th>
                        <th>Detail Produk</th>
                        <th>Jasa Pengiriman</th>
                        <th>Ongkir</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>

                    ${data.orders.slice().reverse().map(order => `
                        <tr>
                            <td>
                                #${order.id}
                                <br>
                                ${esc(order.nama)}
                                <br>
                                <small>${esc(order.tanggal)}</small>
                            </td>

                            <td>${esc(order.alamat)}</td>

                            <td>
                                ${order.items.map(item =>
                                    `${esc(item.nama)} × ${item.jumlah}`
                                ).join('<br>')}
                            </td>

                            <td>
                                ${esc(order.jasaPengiriman || 'Belum tersedia')}
                                <br>
                                <small>
                                    Estimasi:
                                    ${esc(order.estimasiPengiriman || '-')}
                                </small>
                            </td>

                            <td>${money(order.ongkir || 0)}</td>

                            <td>${money(order.total)}</td>

                            <td>
                                <select onchange="changeStatus(${order.id}, this.value)">
                                    ${[
                                        'Menunggu',
                                        'Diproses',
                                        'Dikirim',
                                        'Selesai',
                                        'Dibatalkan'
                                    ].map(status => `
                                        <option value="${status}"
                                            ${order.status === status ? 'selected' : ''}>
                                            ${status}
                                        </option>
                                    `).join('')}
                                </select>
                            </td>
                        </tr>
                    `).join('')}
                </table>
            </div>
        `
        : `
            <div class="empty">
                Belum ada pesanan masuk.
            </div>
        `;
}


// ==========================================
// UBAH STATUS PESANAN
// ==========================================

function changeStatus(id, status) {
    let data = loadDB();

    let order = data.orders.find(item => item.id === id);

    if (order) {
        order.status = status;

        saveDB(data);

        notice('Status pesanan berhasil diperbarui.');
    }
}


// ==========================================
// KELOLA SUPPLIER
// ==========================================

function renderSupplierList() {
    let root = document.getElementById('supplierList');

    if (!root) return;

    let data = loadDB();

    root.innerHTML = data.suppliers.map(supplier => `
        <span class="badge" style="margin:4px">
            ${esc(supplier)}
        </span>
    `).join('');

    let select = document.querySelector(
        '#productForm select[name="supplier"]'
    );

    if (select) {
        select.innerHTML = data.suppliers.map(supplier => `
            <option>${esc(supplier)}</option>
        `).join('');
    }
}

function supplierForm() {
    let form = document.getElementById('supplierForm');

    if (!form) return;

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        let data = loadDB();

        let supplier = form.nama.value.trim();

        if (supplier && !data.suppliers.includes(supplier)) {
            data.suppliers.push(supplier);

            saveDB(data);

            form.reset();

            renderSupplierList();

            notice('Supplier berhasil ditambahkan.');
        }
    });
}

function renderReviewSection() {
    let root = document.getElementById('reviewContent');

    if (!root) return;

    let data = loadDB();
    let user = current();

    // Produk yang pernah dibeli dan pesanan sudah selesai
    let produkLayak = [];

    if (user && user.role === 'customer') {
        let pesananSelesai = data.orders.filter(order =>
            order.customer === user.email &&
            order.status === 'Selesai'
        );

        pesananSelesai.forEach(order => {
            order.items.forEach(item => {
                let produk = data.products.find(
                    product => product.id === item.productId
                );

                if (
                    produk &&
                    !produkLayak.some(p => p.id === produk.id)
                ) {
                    produkLayak.push(produk);
                }
            });
        });
    }

    // Form ulasan
    let formHTML = '';

    if (user && user.role === 'customer') {
        formHTML = produkLayak.length
            ? `
                <form id="reviewForm" class="panel"
                    style="margin-bottom:20px;">

                    <h3>Berikan Ulasan Produk</h3>

                    <label>Pilih Produk</label>

                    <select name="productId" required>
                        <option value="">-- Pilih Produk --</option>

                        ${produkLayak.map(product => `
                            <option value="${product.id}">
                                ${esc(product.nama)}
                            </option>
                        `).join('')}
                    </select>

                    <label>Rating</label>

                    <select name="rating" required>
                        <option value="">-- Pilih Rating --</option>
                        <option value="5">★★★★★ - Sangat Baik</option>
                        <option value="4">★★★★ - Baik</option>
                        <option value="3">★★★ - Cukup</option>
                        <option value="2">★★ - Kurang</option>
                        <option value="1">★ - Buruk</option>
                    </select>

                    <label>Komentar</label>

                    <textarea
                        name="komentar"
                        rows="3"
                        placeholder="Tuliskan pengalaman kamu..."
                        required
                    ></textarea>

                    <button type="submit">
                        Kirim Ulasan
                    </button>
                </form>
            `
            : `
                <p>
                    Kamu bisa memberikan ulasan setelah pesanan
                    berstatus Selesai.
                </p>
            `;
    } else {
        formHTML = `
            <p>
                Silakan
                <a href="login-e-commerce.html">login</a>
                sebagai pelanggan untuk memberikan ulasan.
            </p>
        `;
    }

    // Menampilkan ulasan
    let reviewHTML = data.reviews.length
        ? data.reviews.slice().reverse().map(review => {
            let produk = data.products.find(
                product => product.id === review.productId
            );

            return `
                <div class="panel" style="margin-bottom:12px;">

                    <h3>${esc(produk?.nama || 'Produk')}</h3>

                    <div style="color:#f5a623; font-size:20px;">
                        ${'★'.repeat(review.rating)}
                        ${'☆'.repeat(5 - review.rating)}
                    </div>

                    <p>${esc(review.komentar)}</p>

                    <small>
                        Oleh ${esc(review.nama)}
                        · ${esc(review.tanggal)}
                    </small>

                </div>
            `;
        }).join('')
        : '<p>Belum ada ulasan pelanggan.</p>';

    root.innerHTML = `
        ${formHTML}

        <h3>Ulasan dari Pelanggan</h3>

        ${reviewHTML}
    `;

    // Proses menyimpan ulasan
    let form = document.getElementById('reviewForm');

    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault();

            let db = loadDB();

            let productId = Number(form.productId.value);
            let rating = Number(form.rating.value);
            let komentar = form.komentar.value.trim();

            if (!productId || rating < 1 || rating > 5 || !komentar) {
                alert('Lengkapi semua data ulasan!');
                return;
            }

            // Pastikan pelanggan memiliki pesanan selesai
            let pernahMembeli = db.orders.some(order =>
                order.customer === user.email &&
                order.status === 'Selesai' &&
                order.items.some(item =>
                    item.productId === productId
                )
            );

            if (!pernahMembeli) {
                alert('Kamu hanya bisa mengulas produk yang sudah dibeli dan selesai.');
                return;
            }

            // Cegah ulasan ganda
            let sudahMengulas = db.reviews.some(review =>
                review.customer === user.email &&
                review.productId === productId
            );

            if (sudahMengulas) {
                alert('Kamu sudah memberikan ulasan untuk produk ini.');
                return;
            }

            db.reviews.push({
                id: Date.now(),
                productId: productId,
                customer: user.email,
                nama: user.nama,
                rating: rating,
                komentar: komentar,
                tanggal: new Date().toLocaleDateString('id-ID')
            });

            try {
                saveDB(db);
                alert('Terima kasih! Ulasan berhasil dikirim.');
                renderReviewSection();
            } catch (error) {
                alert('Ulasan gagal disimpan.');
            }
        });
    }
}

/* ==========================================
   RETUR DAN PENGEMBALIAN DANA CUSTOMER
========================================== */

function renderCustomerReturns() {
    if (!requireRole('customer')) return;

    const root = document.getElementById('returnContent');
    if (!root) return;

    const user = current();
    const db = loadDB();

    const orders = db.orders.filter(order =>
        order.customer === user.email &&
        order.status === 'Selesai'
    );

    let formHTML = '';

    orders.forEach(order => {
        order.items.forEach(item => {
            const sudahRetur = db.returnRequests.some(retur =>
                retur.orderId === order.id &&
                retur.productId === item.productId &&
                retur.customer === user.email
            );

            if (sudahRetur) return;

            const refund = Number(item.harga) * Number(item.jumlah);

            formHTML += `
                <form class="returnForm panel"
                    data-order="${order.id}"
                    data-product="${item.productId}">

                    <h3>${esc(item.nama)}</h3>
                    <p>Nomor pesanan: #${order.id}</p>
                    <p>Jumlah: ${item.jumlah}</p>
                    <p>Estimasi refund: <strong>${money(refund)}</strong></p>

                    <label>Alasan Pengembalian</label>
                    <select name="alasan" required>
                        <option value="">-- Pilih Alasan --</option>
                        <option>Barang rusak</option>
                        <option>Barang tidak sesuai pesanan</option>
                        <option>Salah ukuran</option>
                        <option>Barang cacat</option>
                        <option>Barang kurang atau tidak lengkap</option>
                        <option>Alasan lainnya</option>
                    </select>

                    <label>Keterangan</label>
                    <textarea name="keterangan" required></textarea>

                    <label>Foto Bukti Barang</label>
                    <input type="file" name="foto"
                        accept="image/*" required>

                    <h3>Metode Pengembalian Dana</h3>

                    <label>Pilih Metode</label>
                    <select name="metodeRefund" class="metodeRefund" required>
                        <option value="">-- Pilih Metode --</option>
                        <option value="Transfer Bank">Transfer Bank</option>
                        <option value="E-Wallet">E-Wallet</option>
                    </select>

                    <div class="detailBank" hidden>
                        <label>Nama Bank</label>
                        <input name="namaBank"
                            placeholder="Contoh: BCA / BRI / BNI">
                    </div>

                    <div class="detailEwallet" hidden>
                        <label>Jenis E-Wallet</label>
                        <select name="jenisEwallet">
                            <option value="">-- Pilih --</option>
                            <option>DANA</option>
                            <option>GoPay</option>
                            <option>OVO</option>
                            <option>ShopeePay</option>
                        </select>
                    </div>

                    <label>Nomor Rekening / E-Wallet</label>
                    <input name="nomorTujuan"
                        inputmode="numeric" required>

                    <label>Nama Pemilik Rekening / Akun</label>
                    <input name="namaPemilik" required>

                    <button type="submit">
                        Ajukan Retur dan Refund
                    </button>
                </form>
            `;
        });
    });

    const returSaya = db.returnRequests.filter(retur =>
        retur.customer === user.email
    ).reverse();

    const statusHTML = returSaya.length
        ? returSaya.map(retur => `
            <div class="panel" style="margin-bottom:12px;">

                <h3>${esc(retur.namaProduk)}</h3>

                <p>Pesanan: #${retur.orderId}</p>
                <p>Jumlah: ${retur.jumlah}</p>
                <p>Alasan: ${esc(retur.alasan)}</p>
                <p>Estimasi refund: ${money(retur.jumlahRefund || 0)}</p>
                <p>Metode: ${esc(retur.metodeRefund || '-')}</p>
                <p>Tujuan dana: ${esc(retur.detailTujuan || '-')}</p>

                <p>Status:
                    <strong>${esc(retur.status)}</strong>
                </p>

                ${retur.catatanAdmin ? `
                    <p>Catatan Admin: ${esc(retur.catatanAdmin)}</p>
                ` : ''}

                ${retur.resi ? `
                    <p>Kurir: ${esc(retur.kurir)}</p>
                    <p>Nomor Resi: ${esc(retur.resi)}</p>
                ` : ''}

                ${retur.foto ? `
                    <img src="${retur.foto}" width="140">
                ` : ''}

                ${retur.status === 'Disetujui' ? `
                    <form class="returnShipmentForm"
                        data-id="${retur.id}">

                        <h4>Informasi Pengiriman Barang Kembali</h4>

                        <label>Jasa Pengiriman</label>
                        <input name="kurir" required>

                        <label>Nomor Resi</label>
                        <input name="resi" required>

                        <button type="submit">Kirim Nomor Resi</button>
                    </form>
                ` : ''}

                ${retur.buktiTransfer ? `
                    <p>Bukti Pengembalian Dana:</p>
                    <img src="${retur.buktiTransfer}" width="180">
                ` : ''}

            </div>
        `).join('')
        : '<p>Belum ada pengajuan retur.</p>';

    root.innerHTML = `
        <h3>Ajukan Pengembalian Barang dan Dana</h3>

        ${formHTML || '<p>Tidak ada pesanan yang memenuhi syarat. Pesanan harus berstatus Selesai.</p>'}

        <hr>

        <h3>Status Pengajuan Retur Saya</h3>

        ${statusHTML}
    `;

    // Pilihan bank atau e-wallet
    root.querySelectorAll('.returnForm').forEach(form => {

        const metode = form.elements.metodeRefund;

        metode.addEventListener('change', () => {
            const bank = form.querySelector('.detailBank');
            const wallet = form.querySelector('.detailEwallet');

            bank.hidden = metode.value !== 'Transfer Bank';
            wallet.hidden = metode.value !== 'E-Wallet';

            form.elements.namaBank.required =
                metode.value === 'Transfer Bank';

            form.elements.jenisEwallet.required =
                metode.value === 'E-Wallet';
        });

        // Mengirim pengajuan retur
        form.addEventListener('submit', event => {
            event.preventDefault();

            const file = form.elements.foto.files[0];

            if (!file || !file.type.startsWith('image/')) {
                alert('Unggah foto bukti barang terlebih dahulu.');
                return;
            }

            if (file.size > 700 * 1024) {
                alert('Ukuran foto maksimal 700 KB.');
                return;
            }

            const metodeRefund = form.elements.metodeRefund.value;
            const nomorTujuan = form.elements.nomorTujuan.value.trim();
            const namaPemilik = form.elements.namaPemilik.value.trim();
            const namaBank = form.elements.namaBank.value.trim();
            const jenisEwallet = form.elements.jenisEwallet.value;

            if (!metodeRefund || !nomorTujuan || !namaPemilik ||
                (metodeRefund === 'Transfer Bank' && !namaBank) ||
                (metodeRefund === 'E-Wallet' && !jenisEwallet)) {
                alert('Lengkapi informasi pengembalian dana.');
                return;
            }

            const reader = new FileReader();

            reader.onload = e => {
                const db = loadDB();

                const orderId = Number(form.dataset.order);
                const productId = Number(form.dataset.product);

                const order = db.orders.find(order =>
                    order.id === orderId &&
                    order.customer === current().email &&
                    order.status === 'Selesai'
                );

                if (!order) {
                    alert('Pesanan tidak memenuhi syarat retur.');
                    return;
                }

                const item = order.items.find(item =>
                    item.productId === productId
                );

                if (!item) return;

                const sudahAda = db.returnRequests.some(retur =>
                    retur.orderId === orderId &&
                    retur.productId === productId &&
                    retur.customer === current().email
                );

                if (sudahAda) {
                    alert('Produk sudah diajukan untuk retur.');
                    return;
                }

                const detailTujuan =
                    metodeRefund === 'Transfer Bank'
                    ? `${namaBank} • ${nomorTujuan} • ${namaPemilik}`
                    : `${jenisEwallet} • ${nomorTujuan} • ${namaPemilik}`;

                db.returnRequests.push({
                    id: Date.now(),
                    orderId,
                    productId,
                    namaProduk: item.nama,
                    customer: current().email,
                    namaCustomer: current().nama,
                    jumlah: item.jumlah,
                    jumlahRefund: Number(item.harga) * Number(item.jumlah),
                    alasan: form.elements.alasan.value,
                    keterangan: form.elements.keterangan.value.trim(),
                    foto: e.target.result,
                    metodeRefund,
                    namaBank,
                    jenisEwallet,
                    nomorTujuan,
                    namaPemilik,
                    detailTujuan,
                    status: 'Menunggu',
                    catatanAdmin: '',
                    kurir: '',
                    resi: '',
                    buktiTransfer: '',
                    tanggal: new Date().toLocaleString('id-ID')
                });

                try {
                    saveDB(db);
                    alert('Pengajuan retur dan refund berhasil dikirim.');
                    renderCustomerReturns();
                } catch (error) {
                    alert('Gagal menyimpan pengajuan. Penyimpanan browser mungkin penuh.');
                }
            };

            reader.readAsDataURL(file);
        });
    });

    // Customer mengirim nomor resi
    root.querySelectorAll('.returnShipmentForm').forEach(form => {

        form.addEventListener('submit', event => {
            event.preventDefault();

            const db = loadDB();

            const retur = db.returnRequests.find(item =>
                item.id === Number(form.dataset.id) &&
                item.customer === current().email &&
                item.status === 'Disetujui'
            );

            if (!retur) return;

            retur.kurir = form.elements.kurir.value.trim();
            retur.resi = form.elements.resi.value.trim();
            retur.status = 'Dalam Pengiriman';

            saveDB(db);

            alert('Informasi pengiriman berhasil dikirim.');

            renderCustomerReturns();
        });
    });
}


/* ==========================================
   KELOLA RETUR DAN REFUND ADMIN
========================================== */

function renderAdminReturns() {
    const root = document.getElementById('adminReturns');

    if (!root || !requireRole('admin')) return;

    const db = loadDB();

    root.innerHTML = db.returnRequests.length
        ? db.returnRequests.slice().reverse().map(retur => `

            <div class="panel" style="margin-bottom:15px;">

                <h3>${esc(retur.namaProduk)}</h3>

                <p>Nomor Retur: #${retur.id}</p>
                <p>Nomor Pesanan: #${retur.orderId}</p>
                <p>Customer: ${esc(retur.namaCustomer)}</p>
                <p>Email: ${esc(retur.customer)}</p>
                <p>Jumlah: ${retur.jumlah}</p>

                <p>Nilai Refund:
                    <strong>${money(retur.jumlahRefund || 0)}</strong>
                </p>

                <p>Alasan: ${esc(retur.alasan)}</p>
                <p>Keterangan: ${esc(retur.keterangan)}</p>
                <p>Metode: ${esc(retur.metodeRefund || '-')}</p>
                <p>Tujuan Dana: ${esc(retur.detailTujuan || '-')}</p>

                ${retur.foto ? `
                    <p>Foto Bukti:</p>
                    <img src="${retur.foto}" width="180">
                ` : ''}

                ${retur.resi ? `
                    <p>Kurir: ${esc(retur.kurir)}</p>
                    <p>Nomor Resi: ${esc(retur.resi)}</p>
                ` : ''}

                <p>Status:
                    <strong>${esc(retur.status)}</strong>
                </p>

                <label>Catatan Admin</label>
                <textarea id="catatanRetur${retur.id}"
                    rows="2">${esc(retur.catatanAdmin || '')}</textarea>

                <label>Ubah Status</label>
                <select id="statusRetur${retur.id}">
                    ${[
                        'Menunggu',
                        'Disetujui',
                        'Ditolak',
                        'Dalam Pengiriman',
                        'Barang Diterima',
                        'Selesai'
                    ].map(status => `
                        <option value="${status}"
                            ${retur.status === status ? 'selected' : ''}>
                            ${status}
                        </option>
                    `).join('')}
                </select>

                <label>Upload Bukti Transfer</label>
                <input type="file"
                    id="buktiTransfer${retur.id}"
                    accept="image/*">

                <button type="button"
                    onclick="updateReturnStatus(${retur.id})">
                    Simpan Perubahan Refund
                </button>

                ${retur.buktiTransfer ? `
                    <p>Bukti Transfer:</p>
                    <img src="${retur.buktiTransfer}" width="180">
                ` : ''}

            </div>

        `).join('')
        : '<p>Belum ada pengajuan retur dari customer.</p>';
}


/* ==========================================
   ADMIN MEMPERBARUI STATUS REFUND
========================================== */

function updateReturnStatus(id) {
    if (!requireRole('admin')) return;

    const db = loadDB();

    const retur = db.returnRequests.find(item => item.id === id);

    if (!retur) {
        alert('Pengajuan retur tidak ditemukan.');
        return;
    }

    const status = document.getElementById('statusRetur' + id).value;

    const catatan = document.getElementById('catatanRetur' + id)
        .value.trim();

    const inputBukti = document.getElementById('buktiTransfer' + id);
    const file = inputBukti.files[0];

    if (status === 'Ditolak' && !catatan) {
        alert('Admin wajib memberikan alasan penolakan.');
        return;
    }

    if (status === 'Selesai' && !retur.buktiTransfer && !file) {
        alert('Upload bukti transfer sebelum menyelesaikan refund.');
        return;
    }

    if (file && (
        !file.type.startsWith('image/') ||
        file.size > 700 * 1024
    )) {
        alert('Bukti transfer harus berupa gambar maksimal 700 KB.');
        return;
    }

    const simpan = bukti => {
        retur.status = status;
        retur.catatanAdmin = catatan;

        if (bukti) {
            retur.buktiTransfer = bukti;
        }

        try {
            saveDB(db);
            alert('Data retur/refund berhasil diperbarui.');
            renderAdminReturns();
        } catch (error) {
            alert('Gagal menyimpan perubahan.');
        }
    };

    if (file) {
        const reader = new FileReader();

        reader.onload = event => {
            simpan(event.target.result);
        };

        reader.readAsDataURL(file);
    } else {
        simpan('');
    }
}


// ==========================================
// MENJALANKAN FUNGSI SESUAI HALAMAN
// ==========================================

document.addEventListener('DOMContentLoaded', function() {

    // Menampilkan navigasi
    nav();

    let page = document.body.dataset.page;

    // Halaman utama
    if (page === 'home') {
    renderProducts();
    renderReviewSection();
    }

    // Login gabungan customer dan admin
    if (page === 'login') {
        loginPage();
    }

    // Pendaftaran customer
    if (page === 'register') {
        registerPage();
    }

    // Keranjang
    if (page === 'cart') {
        renderCart();
    }

   // Riwayat pesanan dan pengembalian barang
if (page === 'history') {
    renderHistory();
    renderCustomerReturns();
}
    // Dashboard admin
    if (page === 'admin') {
        adminDashboard();
        productForm();
        supplierForm();
    }

});