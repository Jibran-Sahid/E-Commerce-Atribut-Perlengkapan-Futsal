E-COMMERCE FUTSAL - GITHUB PAGES

Isi folder:
- index.html: halaman awal GitHub Pages (salinan halaman-utama.html)
- halaman-utama.html: beranda toko
- login-e-commerce.html: login customer/admin
- daftar-customer.html: pendaftaran customer (tautan login sudah diperbaiki)
- keranjang-customer.html: halaman keranjang (ditambahkan karena app-e-commerce.js membutuhkannya)
- riwayat-customer.html: riwayat pesanan dan retur
- dashboard-admin.html: dashboard admin
- style-e-commerce.css: stylesheet
- app-e-commerce.js: logika aplikasi

PENTING:
Aplikasi ini masih berupa demo frontend yang menyimpan data di localStorage/sessionStorage browser.
Data akun, pesanan, stok, dan ulasan tidak tersimpan di server dan tidak tersinkron antarperangkat/pengguna.
Kredensial admin ditulis di JavaScript sehingga dapat dilihat publik. Jangan gunakan untuk transaksi atau data pelanggan sungguhan sebelum dibuat backend, database, dan autentikasi yang aman.

Login demo admin saat ini:
Email: admin@ecommerce.test
Password: admin123

Untuk GitHub Pages:
1. Buat repository GitHub baru.
2. Upload SELURUH ISI folder ini (bukan folder luarnya) ke root repository.
3. Pastikan index.html terlihat langsung di halaman utama repository.
4. Settings > Pages > Deploy from a branch.
5. Branch: main; Folder: /(root); Save.
6. Tunggu proses deployment selesai, lalu buka URL GitHub Pages yang ditampilkan di Settings > Pages.
