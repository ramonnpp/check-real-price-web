# SPRINT Plan — checkrealprice.web.app

**Referensi Utama:** `docs/PRD.md`\
**Referensi Desain:** `docs/design-reference/` (mockup Desktop & Mobile, Light/Dark, ID/EN)\
**Cara Pakai dengan Claude Code:** Eksekusi satu sprint per sesi/perintah. Pastikan *Definition of Done* (DoD) di akhir sprint lolos sebelum lanjut ke sprint berikutnya.

---

## Sprint 1 — Fondasi Project & Mesin Hitung (Client-Side)

**Tujuan:** Project berjalan lokal dengan warna brand yang tepat dan semua logika matematika teruji akurat tanpa UI yang rumit dulu.

### Tasks

* \[ \] Inisialisasi project **React + Vite + TypeScript**.
* \[ \] Pasang dan konfigurasi **Tailwind CSS** (aktifkan strategi `darkMode: 'class'`) serta **Lucide React**.
* \[ \] Daftarkan warna brand di konfigurasi Tailwind:
  * `primary`: `#034694`
  * `accent`: `#FF8000`
* \[ \] Buat tipe data TypeScript sesuai `docs/PRD.md` (`UnitType`, `PromoTrap`, `ProductOption`).
* \[ \] Buat modul kalkulator murni (`src/utils/calculator.ts`):
  * Konversi satuan dasar: `kg` → `g` (`× 1000`), `l` → `ml` (`× 1000`), `pcs` tetap `pcs`.
  * Hitung `Real Cash Price = basePrice + shippingFee - directDiscount`.
  * Hitung `Effective Price (incl. Coins) = Real Cash Price - cashbackCoins` (terpisah dari *Real Cash Price*).
  * Hitung `Unit Price` per `100g`, `100ml`, atau `1 pcs`.
  * Deteksi jika kategori satuan berbeda (misal `g` vs `ml` atau `g` vs `pcs`).
  * Fungsi *ranking / leaderboard* yang mengurutkan opsi valid dari termurah (#1) ke termahal beserta persentase selisih.
* \[ \] Pastikan input kosong/negatif tidak menghasilkan `NaN`.

### Definition of Done (DoD)

* `npm run dev` berjalan bersih tanpa error TypeScript.
* Fungsi kalkulasi & konversi satuan menghasilkan angka yang benar untuk kasus *bundle*, *refill*, dan beda satuan (`kg` vs `g`).

---

## Sprint 2 — UI Multi-Opsi & Layout Responsif

**Tujuan:** Membangun antarmuka sesuai referensi `docs/design-reference/` untuk layar Desktop dan Mobile dengan dukungan 2–5 opsi.

### Tasks

* \[ \] Bangun **Navbar** ringkas: logo + nama `checkrealprice`, placeholder tombol *Try Example*, *History*, toggle `ID/EN`, dan toggle `Light/Dark`.
* \[ \] Kelola state dinamis `options` (default 2 opsi: A & B, bisa ditambah lewat `+ Tambah Opsi` hingga maks. 5, opsi C–E bisa dihapus).
* \[ \] **Tampilan Desktop (`≥ 1024px`):**
  * Banner **Promo Scanner** di bagian atas.
  * Kartu opsi berdampingan (2–3 kolom; scroll horizontal/grid rapi untuk 4–5 opsi) dengan *highlight* pemenang #1.
  * Panel bawah: **Real Price Leaderboard** (bar perbandingan proporsional) di kiri + **Trap Alerts** di kanan.
* \[ \] **Tampilan Mobile (`< 1024px`):**
  * *Scrollable chip tabs*: `[ Opsi A ] [ Opsi B ] [ Opsi C 🏆 ] [ + Tambah ]`.
  * Form 1 kolom besar (*thumb-friendly*, tinggi input \~48–52px).
  * Area **Paste Promo Text / AI Audit** dalam keadaan terlipat (*expandable*) secara default.
  * **Sticky Bottom Bar (`#034694`)**: pemenang #1, selisih hemat, tombol *Lihat Urutan* (*bottom sheet* leaderboard), dan tombol *Salin* (`#FF8000`).
* \[ \] Tambahkan badge kecil `Coins ≠ Cash` pada input *Cashback Coins*.

### Definition of Done (DoD)

* Menambah/mengubah/menghapus opsi (2–5 opsi) langsung memperbarui *Leaderboard* secara real-time.
* Tampilan Mobile nyaman diketik satu tangan dan tidak ada elemen yang terpotong atau *overflow*.

---

## Sprint 3 — Lokalisasi (ID/EN), Dark Mode, History & Share

**Tujuan:** Menyempurnakan pengalaman pengguna agar siap dipakai sehari-hari tanpa login.

### Tasks

* \[ \] Buat kamus bahasa sederhana `src/i18n/` untuk **Bahasa Indonesia (`ID`)** dan **English (`EN`)**.
* \[ \] Hubungkan toggle `ID/EN` di navbar ke seluruh label, placeholder, peringatan jebakan, dan format ringkasan salin.
* \[ \] Implementasikan toggle **Light Mode / Dark Mode** dengan kelas `dark:` Tailwind dan kontras teks yang nyaman di kedua tema.
* \[ \] Simpan preferensi `lang` dan `theme` ke `localStorage`.
* \[ \] Bangun fitur **History (`localStorage`)**:
  * Simpan otomatis / manual maksimal 10 perbandingan terakhir.
  * Modal/drawer *History* untuk memuat ulang atau menghapus riwayat.
* \[ \] Implementasikan tombol **Coba Contoh (*Try Example*)** dengan data *mock* realistis (contoh: *bundle* vs *refill* dengan jebakan ongkir & koin).
* \[ \] Implementasikan tombol **Copy Summary** (menyalin teks ringkasan rapi siap kirim ke WhatsApp) dan tombol **Reset**.

### Definition of Done (DoD)

* Reload halaman mempertahankan pilihan bahasa, tema, dan riwayat perbandingan terakhir.
* Klik *Try Example* langsung mengisi opsi, menampilkan pemenang, dan memunculkan contoh *Trap Alerts*.

---

## Sprint 4 — AI Promo Scanner & Deploy ke `.web.app`

**Tujuan:** Mengaktifkan fitur bedah teks promo dan merilis MVP ke domain `checkrealprice.web.app`.

### Tasks

* \[ \] Buat fungsi/service **AI Promo Scanner** yang menerima teks promo *marketplace* dan mengembalikan JSON terstruktur sesuai skema di `docs/PRD.md`.
* \[ \] Sediakan *mock fallback* / pesan error ramah jika API gagal atau belum dikonfigurasi, tanpa menimpa angka manual yang sudah diketik user.
* \[ \] (Opsional/Production) Pasang jembatan API ringan (Cloudflare Worker atau Firebase Cloud Functions) agar API key AI aman di sisi server.
* \[ \] Pasang aset final di folder `public/`: `favicon.ico`, `apple-touch-icon.png`, dan `og-image.png`.
* \[ \] Konfigurasi `firebase.json` dan `.firebaserc`, lalu build & deploy:
  * `npm run build`
  * `firebase deploy --only hosting`
* \[ \] Uji coba langsung di HP & desktop pada URL live **`https://checkrealprice.web.app`**.

### Definition of Done (DoD)

* Semua *Acceptance Criteria* pada bagian 8 `docs/PRD.md` terpenuhi.
* Aplikasi live di `checkrealprice.web.app`, responsif, cepat, dan bebas error di console.