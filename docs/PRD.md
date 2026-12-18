# PRD — checkrealprice.web.app

**Versi:** 1.0 (MVP)\
**Tipe Produk:** Lightweight Utility Web App (Anti-CRUD, 1 Layar, Tanpa Login)\
**Domain:** `checkrealprice.web.app`\
**Brand Colors:** Primary Blue `#034694` | Accent Orange `#FF8000`

---

## 1. Latar Belakang & Tujuan

Promo *marketplace* sering memakai trik psikologis (harga coret, *bundle* yang terlihat lebih murah padahal isi lebih sedikit, syarat gratis ongkir minimum belanja, dan *cashback* koin yang bukan potongan tunai).

**Tujuan:**\
Membantu pembeli online mengetahui **harga bersih tunai (*Real Cash Price*)**, membandingkan **harga per satuan (*Unit Price*)** dari beberapa opsi secara adil, dan mendeteksi **jebakan syarat promo** sebelum *checkout* dalam satu layar yang cepat dan ringan.

---

## 2. Target Pengguna & Prinsip Produk

* **Target:** Pembeli online harian/bulanan (mobile & desktop) yang membandingkan 2–5 produk/varian di *marketplace*.
* **Prinsip:**
  1. **Zero Friction:** Langsung pakai tanpa login, tanpa registrasi, tanpa database backend.
  2. **Deterministic Math:** Semua perhitungan harga dilakukan oleh JavaScript di browser (100% akurat). AI **tidak boleh** menghitung matematika.
  3. **Coins ≠ Cash:** *Cashback* koin/saldo dipisahkan dari potongan tunai agar tidak menipu pengguna.
  4. **Mobile-First & Thumb-Friendly:** Input besar dan nyaman di layar HP, tetap efisien di layar desktop.

---

## 3. Scope Fitur (MVP v1.0)

### 3.1 Perbandingan Multi-Opsi (2–5 Opsi)

* Default saat pertama buka: **2 opsi (Opsi A & Opsi B)**.
* Tombol **`+ Tambah Opsi`** untuk menambah hingga maksimal **5 opsi**.
* Opsi C–E dapat dihapus dengan tombol hapus; Opsi A & B minimal tetap ada.
* Setiap opsi memiliki field:
  * `name` (Nama singkat produk/varian, opsional)
  * `basePrice` (Harga awal dalam Rp)
  * `quantityValue` (Angka berat/volume/jumlah)
  * `quantityUnit` (`g`, `kg`, `ml`, `l`, `pcs`)
  * `shippingFee` (Ongkir dalam Rp)
  * `directDiscount` (Diskon/voucher tunai dalam Rp)
  * `cashbackCoins` (Cashback koin/saldo dalam Rp — diberi label `Coins ≠ Cash`)

### 3.2 Mesin Kalkulasi (Client-Side)

* **Konversi Satuan Dasar:**
  * `kg` → `g` (`× 1000`)
  * `l` → `ml` (`× 1000`)
  * `pcs` → tetap `pcs`
* **Rumus Pasti:**
  * `Real Cash Price = basePrice + shippingFee - directDiscount`
  * `Unit Price = Real Cash Price / normalizedQuantity`
  * Ditampilkan per **`100g`**, **`100ml`**, atau **`1 pcs`** agar mudah dibaca.
  * `Effective Price (incl. Coins) = Real Cash Price - cashbackCoins` (ditampilkan sebagai angka sekunder saja).
* **Leaderboard / Ranking Otomatis:**
  * Mengurutkan semua opsi valid dari *Unit Price* termurah (#1) ke termahal.
  * Menampilkan persentase selisih terhadap juara #1 (contoh: `"+7.1% lebih mahal"`).

### 3.3 Promo Scanner / AI Audit (Opsional & Non-Blocking)

* Pengguna dapat menempel (*paste*) teks deskripsi atau syarat promo *marketplace*.
* AI mengekstrak angka ke form opsi terkait dan mengembalikan daftar `trap_alerts`.
* Jika API belum dikonfigurasi/gagal, mode kalkulator manual tetap berjalan penuh.
* Sediakan tombol **"Coba Contoh" (*Try Example*)** dengan data *mock* realistis (contoh: *bundle* vs *refill* dengan jebakan ongkir & koin).

### 3.4 Lokalisasi (ID / EN) & Tema (Light / Dark)

* Toggle bahasa di *navbar*: **Indonesia (`ID`)** & **English (`EN`)**. Semua label, placeholder, peringatan, dan ringkasan salin WA ikut berubah.
* Toggle tema di *navbar*: **Light Mode** & **Dark Mode** (Tailwind `class` strategy), tersimpan di `localStorage`.

### 3.5 Riwayat Lokal & Bagikan

* **History (`localStorage`):** Menyimpan maksimal 10 perbandingan terakhir (bisa dimuat ulang ke form atau dihapus).
* **Copy Summary:** Menyalin ringkasan teks pendek siap kirim ke WhatsApp/chat.
* **Reset:** Mengosongkan form untuk perbandingan baru.

---

## 4. Kontrak Data (TypeScript & AI JSON Schema)

### 4.1 Model Opsi di Frontend

```ts
type UnitType = 'g' | 'kg' | 'ml' | 'l' | 'pcs';

interface PromoTrap {
  severity: 'high' | 'medium' | 'low';
  type: 'min_spend_trap' | 'cashback_illusion' | 'fake_discount' | 'unit_trick' | 'other';
  title: string;
  explanation: string;
}

interface ProductOption {
  id: string;
  label: string;        // "Option A", "Option B", dst.
  name: string;
  basePrice: number;
  quantityValue: number;
  quantityUnit: UnitType;
  shippingFee: number;
  directDiscount: number;
  cashbackCoins: number;
  traps: PromoTrap[];
}
```

### 4.2 Output JSON dari AI ("Bedah Promo")

```json
{
  "item_name": "Sabun Cuci Muka 100ml Bundle 2",
  "extracted_numbers": {
    "base_price": 85000,
    "shipping_fee": 12000,
    "direct_discount": 10000,
    "cashback_coins": 5000,
    "quantity_value": 200,
    "quantity_unit": "ml"
  },
  "trap_alerts": [
    {
      "severity": "high",
      "type": "min_spend_trap",
      "title": "Syarat Gratis Ongkir Menjebak",
      "explanation": "Gratis ongkir baru aktif di belanja Rp100.000."
    }
  ],
  "verdict_note": "Secara tunai lebih mahal di awal dibanding beli satuan."
}
```

---

## 5. Panduan UI/UX Responsif

* **Referensi Visual (Wajib Diikuti):** Implementasi antarmuka (tata letak, proporsi kartu, hierarki warna, *spacing*, dan komponen *toggle*) **mengacu langsung pada foto desain *mockup* final** yang dilampirkan di folder proyek (mis. `docs/design-reference/`):
  * **Desktop Light/Dark Mode (EN/ID):** Mengikuti komposisi navbar, banner *Promo Scanner*, kartu opsi berdampingan dengan *highlight* pemenang, serta panel bawah *Leaderboard* + *Trap Alerts*.
  * **Mobile Light/Dark Mode (ID/EN):** Mengikuti *scrollable chip tabs* di atas, form 1 kolom besar (*thumb-friendly*), bagian *AI Audit* yang terlipat, dan *sticky bottom bar* berwarna biru `#034694` dengan tombol aksi oranye `#FF8000`.
* **Warna:** Primary `#034694` (header/winner/tab aktif), Accent `#FF8000` (CTA AI Audit, Copy Summary, alert jebakan).
* **Desktop (`≥ 1024px`):**
  * Navbar ringkas: Logo, *Try Example*, *History*, Toggle `ID/EN`, Toggle `Light/Dark`.
  * Banner **Promo Scanner** di atas area input.
  * Kartu opsi berdampingan (2–3 kolom; 4–5 opsi menggunakan grid/scroll horizontal + tombol `+ Add Option`).
  * Panel bawah: **Real Price Leaderboard** (kiri) + **Trap Alerts** (kanan).
* **Mobile (`< 1024px`):**
  * *Scrollable chip tabs*: `[ Opsi A ] [ Opsi B ] [ Opsi C 🏆 ] [ + Tambah ]`.
  * Form 1 kolom berukuran besar (*thumb-friendly*, tinggi input \~48–52px).
  * Kolom *Paste Promo Text / AI Audit* dalam keadaan **terlipat (*expandable*)** agar layar tidak sumpek.
  * **Sticky Bottom Bar (`#034694`):** Menampilkan pemenang #1, selisih hemat, tombol *Lihat Urutan* (*bottom sheet* leaderboard), dan tombol *Salin*.

---

## 6. Edge Cases & Validasi

* Input kosong atau negatif diperlakukan sebagai `0` untuk mencegah `NaN`.
* Jika `quantityValue <= 0`, *Unit Price* tidak dihitung dan opsi ditandai *"Isi berat/jumlah"*.
* Jika user membandingkan **satuan berbeda kategori** (misal `g` vs `ml` atau `g` vs `pcs`), tampilkan peringatan bahwa perbandingan satuan tidak setara.
* Saat AI gagal merespons atau output tidak lengkap, tampilkan pesan error ramah dan jangan menimpa angka manual yang sudah diketik user.

---

## 7. Tech Stack & Non-Functional Requirements

* **Stack:** React + Vite + TypeScript + Tailwind CSS + Lucide React.
* **Hosting:** Firebase Hosting (`checkrealprice.web.app`).
* **Storage:** `localStorage` (riwayat, preferensi bahasa & tema).
* **AI Bridge (Post-MVP awal):** Serverless endpoint (Cloudflare Worker / Firebase Functions) agar API key tidak terekspos di client.
* **Performa:** Static SPA ringan, kalkulasi instan (<50ms), skor aksesibilitas & kontras teks baik di Light maupun Dark Mode.

---

## 8. Acceptance Criteria (Definisi Selesai MVP)

* \[ \] User bisa membandingkan 2 hingga 5 opsi secara real-time tanpa bug `NaN`.
* \[ \] Konversi `kg↔g` dan `l↔ml` bekerja akurat.
* \[ \] Leaderboard & bar perbandingan selalu terurut dari unit price termurah.
* \[ \] *Cashback* koin selalu terpisah dari *Real Cash Price*.
* \[ \] Toggle `ID/EN` dan `Light/Dark` mengubah seluruh UI dan tersimpan saat reload.
* \[ \] Tampilan Mobile rapi (tab chip + input besar + sticky bottom bar) dan Desktop rapi (split cards).
* \[ \] Riwayat tersimpan di `localStorage` dan tombol *Copy Summary* menyalin teks ke clipboard.
* \[ \] Fitur *Try Example* dan *AI Audit* (mock/API) berjalan mulus dengan penanganan error.