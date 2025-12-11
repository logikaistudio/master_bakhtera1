# Integrasi Laporan Barang Keluar - Warehouse & Inventory

## 📋 Ringkasan

Dokumen ini menjelaskan integrasi antara data Warehouse dan Inventory dengan Laporan Barang Keluar (Outbound Report) di Portal Pabean.

## 🎯 Tujuan

Menampilkan data dari Bridge Warehouse dan Bridge Inventory di Laporan Barang Keluar (Outbound Report) ketika status form adalah "Exit" untuk warehouse dan status exit-related untuk inventory.

## 🔄 Mapping Data

### Dari Warehouse ke Laporan Barang Keluar

| Field Laporan | Source (Warehouse) | Keterangan |
|---------------|-------------------|------------|
| No | Auto-number | Nomor urut otomatis |
| Jenis Dok | jenisDokumenPabean | Jenis dokumen pabean warehouse |
| No. Dokumen | noDokumen / id | Nomor dokumen warehouse |
| Tgl Dok | tanggalDokumen / tanggalMasuk | Tanggal dokumen warehouse |
| Bukti Keluar | noPabean | No. Pabean dari warehouse |
| Tgl Keluar | tanggalKeluar | Tanggal keluar dari warehouse |
| Penerima | penerima / shipper | Penerima atau shipper dari warehouse |
| Kode | kodeBarang | Kode barang warehouse |
| Nama Barang | namaBarang | Nama barang warehouse |
| Jumlah | quantity.keluar / quantity | Qty keluar dari warehouse |
| Satuan | satuan | Satuan dari warehouse |
| Nilai | nilai | Nilai dari warehouse |
| Currency | kurs | Kurs dari warehouse |

### Dari Inventory ke Laporan Barang Keluar

| Field Laporan | Source (Inventory) | Keterangan |
|---------------|-------------------|------------|
| No | Auto-number | Nomor urut otomatis |
| Jenis Dok | jenisDokumenPabean | Jenis dokumen pabean inventory |
| No. Dokumen | no_dokumen / id | Nomor dokumen inventory |
| Tgl Dok | tanggal_status | Tanggal status inventory |
| Bukti Keluar | noPabean | No. Pabean dari inventory |
| Tgl Keluar | tanggal_status | Tanggal status inventory |
| Penerima | penerima / shipper | Penerima atau shipper dari inventory |
| Kode | kode_barang | Kode barang inventory |
| Nama Barang | nama_barang | Nama barang inventory |
| Jumlah | jumlah_keluar / quantity | Qty keluar dari inventory |
| Satuan | unit | Unit dari inventory |
| Nilai | nilai | Nilai dari inventory |
| Currency | kurs | Kurs dari inventory |

## 📊 Kriteria Filter Data

### Warehouse
- **Status harus**: `"Exit"`
- Filter tambahan:
  - Tanggal (startDate - endDate) berdasarkan tanggalKeluar
  - Kode/Nama Barang (item)

### Inventory
- **status_barang harus**: `"exit"`, `"re export"`, `"penjualan dalam negeri"`, atau `"penjualan_dn"` (case-insensitive)
- Filter tambahan:
  - Tanggal (startDate - endDate) berdasarkan tanggal_status
  - Kode/Nama Barang (item)

## 🔍 Cara Kerja

### 1. Loading Data
Komponen `OutboundReport` akan:
1. **Pertama**: Mencoba mengambil data dari API customs
2. **Fallback**: Jika API gagal atau tidak ada data, gunakan data dari Bridge (Warehouse + Inventory)

### 2. Kombinasi Data
Fungsi `loadBridgeData()` akan:
1. Mengambil data warehouse dengan status "Exit"
2. Mengambil data inventory dengan status_barang exit-related
3. Menggabungkan kedua sumber data
4. Menghindari duplikasi berdasarkan `noPabean`
5. Menerapkan filter (tanggal, nama barang)
6. Menghitung summary (total dokumen, total qty keluar, total nilai)

### 3. Indikator Sumber Data
Kartu "Data Source" akan menampilkan:
- **"API Customs"** (biru): Jika data dari API berhasil dimuat
- **"Bridge Systems"** (orange): Jika data dari Warehouse/Inventory

## 📁 File yang Dimodifikasi

### `src/components/kepabeanan/OutboundReport.js`

#### Perubahan Utama:
1. **Default data source** diubah dari `'api'` ke `'bridge'`
2. **Fungsi baru**: `loadBridgeData()` untuk mengambil data dari localStorage
3. **Enhanced `handleSearch()`**: Dengan fallback otomatis ke Bridge data
4. **Mapping field** sesuai dengan struktur data warehouse dan inventory untuk exit

## 🧪 Cara Testing

### 1. Tambah Data di Warehouse
```
// Buka: Bridge -> Warehouse
// Tambah entry baru dengan:
- Status: "Exit"
- Jenis Dokumen Pabean: BC 2.5 / DO
- Penerima: [nama penerima]
- Kode Barang: [kode]
- Nama Barang: [nama]
- Quantity Keluar: [jumlah]
- Satuan: [satuan]
- Nilai: [nilai]
- Kurs: IDR
- Tanggal Keluar: [tanggal]
```

### 2. Cek Laporan Barang Keluar
```
// Buka: Portal Pabean -> Laporan Pengeluaran Barang
// Atau: /bridge/kepabeanan/outbound

// Data dari warehouse dengan status "Exit"
// akan otomatis tampil di laporan
```

### 3. Tambah Data di Inventory (Opsional)
```
// Inventory akan otomatis di-sync dari warehouse
// dengan status "Exit"

// Atau bisa manual tambah di: Bridge -> Inventory
// dengan status_barang: "exit", "re export", dll.
```

## ✅ Fitur yang Ditambahkan

1. **Auto-load Bridge Data**: Data warehouse dan inventory otomatis dimuat
2. **Real-time Filtering**: Filter berdasarkan tanggal keluar dan nama barang
3. **Duplikasi Prevention**: Mencegah data duplikat berdasarkan noPabean
4. **Summary Statistics**: Otomatis menghitung total dokumen, qty keluar, dan nilai
5. **Data Source Indicator**: Menampilkan sumber data (API atau Bridge)
6. **Export Functions**: Support CSV dan PDF
7. **Fallback Handling**: Otomatis fallback ke Bridge data jika API gagal

## 📝 Catatan Penting

1. Data akan **HANYA TAMPIL** jika:
   - **Warehouse**: status = "Exit"
   - **Inventory**: status_barang = "exit", "re export", "penjualan dalam negeri", atau "penjualan_dn"

2. **Pencegahan Duplikasi**:
   - Jika item sudah ada dari warehouse (berdasarkan noPabean),
     item dari inventory TIDAK akan ditambahkan lagi

3. **Priority Data Source**:
   - Priority 1: API Customs (jika tersedia)
   - Priority 2: Bridge Warehouse (status: Exit)
   - Priority 3: Bridge Inventory (status_barang: exit-related)

4. **Perhitungan Qty**:
   - Diambil dari `quantity.keluar` pada warehouse data
   - Atau `jumlah_keluar` pada inventory data

## 🚀 Status Implementasi

- ✅ Mapping field selesai
- ✅ Filter criteria selesai
- ✅ Duplikasi prevention selesai
- ✅ Summary calculation selesai
- ✅ Data source indicator selesai
- ✅ Export functions sudah ada (CSV, PDF)
- ✅ Auto-fallback ke Bridge data

## 📌 Next Steps (Opsional)

1. Tambah validasi tambahan untuk data quality
2. Tambah fitur sorting berdasarkan kolom
3. Tambah pagination untuk data yang banyak
4. Tambah fitur bulk export
5. Tambah fitur detail view per item

---

**Tanggal Implementasi**: 2025-12-05
**Developer**: Kilo Code
**Status**: ✅ Complete