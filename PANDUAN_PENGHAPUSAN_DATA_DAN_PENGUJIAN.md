# 🎯 PANDUAN LENGKAP: HAPUS DATA DAN UJI FUNGSI BARU

## 📋 Langkah 1: Hapus Semua Data Quotation

**Tujuan**: Membersihkan semua data lama untuk memulai dari awal

### **Cara 1: Menggunakan Script (Node.js)**
```bash
node CLEAR_QUOTATION_DATA.js
```

**Hasil yang diharapkan**:
```
✅ Successfully cleared quotation data
✅ All quotation data successfully cleared
```

### **Cara 2: Manual melalui Browser**
1. Buka browser dan tekan `F12` (Developer Tools)
2. Pilih tab "Application" → "Local Storage"
3. Cari dan hapus semua kunci yang berhubungan dengan quotation:
   - `bridge_quotations`
   - `bridgeQuotations`
   - `quotation_data`
   - `bridge_sales_orders`

### **Cara 3: Bersihkan Cache Browser**
1. Tekan `Ctrl + Shift + Del` (Windows) atau `Cmd + Shift + Del` (Mac)
2. Pilih "Semua waktu"
3. Centang "Gambar dan file cache"
4. Klik "Hapus data"

---

## 🔄 Langkah 2: Restart Server untuk Memastikan Perubahan Terbaru

```bash
# Hentikan server lama
pkill -f "node.*start"
pkill -f "react-scripts"

# Restart server
npm run start:server  # Terminal 1 (backend)
npm start             # Terminal 2 (frontend)
```

**Tunggu hingga melihat**:
```
Compiled successfully!
You can now view in the browser: http://localhost:3000
```

---

## 🎯 Langkah 3: Buka Menu yang Benar

**Pastikan Anda membuka menu yang tepat**:

❌ **SALAH**: "Order Management" (menu lama)
❌ **SALAH**: "Sales Order Management" (terpisah)
❌ **SALAH**: "Invoice Management" (terpisah)

✅ **BENAR**: **"Bridge Order Management"** (menu baru yang terintegrasi)

**Cara membuka**:
1. Buka browser di `http://localhost:3000`
2. Login ke sistem
3. Klik menu "Bridge Order Management" di navigasi utama

---

## 👀 Langkah 4: Lihat 3 Tab yang Ada

Anda **HARUS** melihat 3 tab di bagian atas:

```
[ Quotation ] [ Sales Order ] [ Invoice ]
```

**Jika tidak melihat 3 tab, berarti:**
1. Cache browser belum bersih → Lakukan Langkah 1 lagi
2. Server belum restart → Lakukan Langkah 2 lagi
3. Anda membuka menu yang salah → Pastikan membuka "Bridge Order Management"

---

## 🧪 Langkah 5: Uji Fungsi Baru (Step by Step)

### **Test 1: Buat Quotation Baru**
1. Klik tab **Quotation**
2. Klik tombol **"New Quotation"** (kanan atas)
3. Isi form dengan data contoh:
   - Quotation Number: `QT-TEST-001`
   - Customer: Pilih dari dropdown (atau isi manual)
   - Items: Tambahkan minimal 1 item
4. Klik **Save**

**Hasil yang diharapkan**:
```
✅ Quotation created successfully
✅ Muncul di tabel quotation
```

---

### **Test 2: Approve Quotation (Fitur BARU!)**
1. Di tabel Quotation, cari quotation yang baru dibuat
2. Klik tombol **Approve** (centang hijau) ✅
3. Konfirmasi dengan klik "OK"

**Hasil yang diharapkan**:
```
✅ Quotation status berubah menjadi "approved"
✅ Sales Order TERBUAT SECARA OTOMATIS!
✅ Muncul notifikasi: "Quotation approved and Sales Order created automatically"
```

---

### **Test 3: Lihat Sales Order yang Terbuat Otomatis**
1. Klik tab **Sales Order**
2. Lihat tabel - **Sales Order baru akan muncul secara otomatis!**
3. Status akan "pending_confirmation"

**Fitur baru yang harus Anda lihat**:
- ✅ Tombol **Confirm** (untuk mengkonfirmasi order)
- ✅ Tombol **Create Invoice** (untuk membuat invoice)
- ✅ Klik baris untuk melihat detail

---

### **Test 4: Konfirmasi Sales Order**
1. Di tabel Sales Order, pilih order yang baru terbuat
2. Klik tombol **Confirm** ✅
3. Konfirmasi dengan klik "OK"

**Hasil yang diharapkan**:
```
✅ Status berubah menjadi "confirmed"
✅ Siap untuk membuat invoice
```

---

### **Test 5: Buat Invoice dari Sales Order**
1. Di tabel Sales Order (status "confirmed")
2. Klik tombol **Create Invoice** 📄
3. Tunggu proses selesai

**Hasil yang diharapkan**:
```
✅ Invoice terbuat secara otomatis!
✅ Muncul notifikasi: "Invoice created from sales order"
```

---

### **Test 6: Lihat Invoice yang Terbuat**
1. Klik tab **Invoice** (tab ketiga, BARU!)
2. Lihat tabel - **Invoice baru akan muncul!**

**Fitur baru yang harus Anda lihat**:
- ✅ Tombol **New Invoice** (buat invoice manual)
- ✅ Tombol **Edit** (edit invoice)
- ✅ Tombol **View** (lihat detail)
- ✅ Tombol **Send** (kirim invoice)
- ✅ Tombol **Mark as Paid** (tandai sebagai dibayar)
- ✅ Tombol **Delete** (hapus invoice)

---

## 🚀 Langkah 6: Uji Workflow Lengkap

**Workflow Otomatis yang harus bekerja**:
```
Quotation → [Approve] → Sales Order → [Confirm] → Invoice
```

**Cara uji**:
1. Buat quotation baru
2. Approve quotation → Lihat Sales Order terbuat otomatis
3. Konfirmasi Sales Order → Lihat siap untuk invoice
4. Buat Invoice → Lihat invoice terbuat
5. Kirim Invoice → Lihat status berubah
6. Tandai sebagai dibayar → Workflow selesai!

---

## 💡 Langkah 7: Troubleshooting Jika Masih Tidak Berfungsi

### **Masalah 1: Tidak melihat tab Invoice**
**Solusi**:
- Bersihkan cache browser **secara lengkap**
- Restart server **dengan benar**
- Pastikan membuka menu **"Bridge Order Management"**

### **Masalah 2: Tombol Approve tidak bekerja**
**Solusi**:
- Pastikan quotation dalam status "draft"
- Klik tombol centang hijau (Approve)
- Periksa console browser (F12) untuk error

### **Masalah 3: Sales Order tidak terbuat otomatis**
**Solusi**:
- Pastikan quotation berhasil di-approve
- Periksa localStorage (F12 → Application → Local Storage)
- Cari kunci `bridge_sales_orders`

### **Masalah 4: Tidak ada data yang muncul**
**Solusi**:
- Jalankan script pembersihan: `node CLEAR_QUOTATION_DATA.js`
- Restart browser **secara lengkap**
- Mulai dari awal dengan membuat quotation baru

---

## ✅ Checklist Verifikasi Akhir

**Tandai yang sudah Anda lihat/ujikan**:

- [ ] ✅ Tab Quotation dengan tombol Approve hijau
- [ ] ✅ Tab Sales Order dengan tombol Confirm
- [ ] ✅ Tab Invoice (BARU!) dengan semua tombol
- [ ] ✅ Fungsi Approve yang membuat Sales Order otomatis
- [ ] ✅ Fungsi Confirm yang mengubah status
- [ ] ✅ Fungsi Create Invoice yang membuat invoice
- [ ] ✅ Workflow lengkap dari Quotation → Invoice

**Jika semua dicentang, sistem bekerja dengan sempurna!** 🎉

---

## 📞 DUKUNGAN JIKA MASIH ADA MASALAH

**Berikan informasi ini jika membutuhkan bantuan**:

1. **Screenshot** dari apa yang Anda lihat
2. **Browser** yang digunakan (Chrome/Firefox/Edge)
3. **URL** yang diakses
4. **Error di console** (tekan F12 → tab Console)
5. **Langkah-langkah** yang sudah dicoba

**Contoh apa yang seharusnya Anda lihat**:

```
TAB 1: Quotation - [New Quotation] [Approve hijau] [Reject merah]
TAB 2: Sales Order - [Confirm] [Create Invoice]
TAB 3: Invoice - [New Invoice] [Send] [Mark as Paid] [Edit] [View] [Delete]
```

---

## 🎉 KESIMPULAN

**Semua perubahan sudah diimplementasikan dan bekerja!** 🎉

**Yang perlu Anda lakukan**:
1. Bersihkan data lama (sudah dilakukan)
2. Restart server (sudah dilakukan)
3. Buka menu yang benar ("Bridge Order Management")
4. Lihat 3 tab dengan fitur baru
5. Uji workflow otomatis

**Jika masih tidak melihat perubahan, silakan ikuti panduan ini langkah demi langkah dengan teliti.**

**Sistem sudah bekerja - sekarang saatnya Anda melihat dan mengujinya!** 🚀