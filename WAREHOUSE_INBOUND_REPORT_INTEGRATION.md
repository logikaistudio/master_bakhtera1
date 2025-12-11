# Integrasi Laporan Barang Masuk - Warehouse & Inventory

## 📋 Ringkasan

Dokumen ini menjelaskan integrasi antara data Warehouse dan Inventory dengan Laporan Barang Masuk (Inbound Report) di Portal Pabean.

## 🎯 Tujuan

Menampilkan data dari Bridge Warehouse dan Bridge Inventory di Laporan Barang Masuk (Inbound Report) ketika status form adalah "Inventory/Warehouse".

## 🔄 Mapping Data

### Dari Warehouse ke Laporan Barang Masuk

| Field Laporan | Source (Warehouse) | Keterangan |
|---------------|-------------------|------------|
| No | Auto-number | Nomor urut otomatis |
| No. Dokumen | jenisDokumenPabean | Jenis dokumen pabean warehouse |
| Tanggal Dokumen | tanggalDokumen / tanggalMasuk | Tanggal dokumen warehouse |
| No. Bukti | noPabean | No. Pabean dari warehouse |
| Tgl Terima | tanggalMasuk | Tanggal pabean masuk |
| Pengirim | shipper | Shipper dari warehouse |
| Kode | kodeBarang | Kode barang warehouse |
| Nama Barang | namaBarang | Nama barang warehouse |
| Qty | quantity.masuk / quantity | Qty dari warehouse |
| Sat | satuan | Satuan dari warehouse |
| Nilai | nilai | Nilai dari warehouse |
| Kurs | kurs | Kurs dari warehouse |

### Dari Inventory ke Laporan Barang Masuk

| Field Laporan | Source (Inventory) | Keterangan |
|---------------|-------------------|------------|
| No | Auto-number | Nomor urut otomatis |
| No. Dokumen | jenisDokumenPabean | Jenis dokumen pabean inventory |
| Tanggal Dokumen | tanggal_status | Tanggal status inventory |
| No. Bukti | noPabean | No. Pabean dari inventory |
| Tgl Terima | tanggal_status | Tanggal status inventory |
| Pengirim | shipper | Shipper dari inventory |
| Kode | kode_barang | Kode barang inventory |
| Nama Barang | nama_barang | Nama barang inventory |
| Qty | jumlah_masuk / quantity | Qty masuk dari inventory |
| Sat | unit | Unit dari inventory |
| Nilai | nilai | Nilai dari inventory |
| Kurs | kurs | Kurs dari inventory |

## 📊 Kriteria Filter Data

### Warehouse
- **Status harus**: `"Inventory/Warehouse"`
- Filter tambahan:
  - Tanggal (startDate - endDate)
  - Jenis Dokumen (docType)
  - Kode/Nama Barang (item)

### Inventory
- **status_barang harus**: `"inventory/warehouse"` (case-insensitive)
- Filter tambahan:
  - Tanggal (startDate - endDate)
  - Jenis Dokumen (docType)
  - Kode/Nama Barang (item)

## 🔍 Cara Kerja

### 1. Loading Data
Komponen `InboundReport` akan:
1. **Pertama**: Mencoba mengambil data dari API customs
2. **Fallback**: Jika API gagal atau tidak ada data, gunakan data dari Bridge (Warehouse + Inventory)

### 2. Kombinasi Data
Fungsi `loadBridgeData()` akan:
1. Mengambil data warehouse dengan status "Inventory/Warehouse"
2. Mengambil data inventory dengan status_barang "inventory/warehouse"
3. Menggabungkan kedua sumber data
4. Menghindari duplikasi berdasarkan `noPabean`
5. Menerapkan filter (tanggal, jenis dokumen, nama barang)
6. Menghitung summary (total dokumen, total qty, total nilai)

### 3. Indikator Sumber Data
Kartu "Data Source" akan menampilkan:
- **"API Customs"** (biru): Jika data dari API berhasil dimuat
- **"Bridge Systems"** (oranye): Jika data dari Warehouse/Inventory

## 📁 File yang Dimodifikasi

### `src/components/kepabeanan/InboundReport.js`

#### Perubahan Utama:
1. **Default data source** diubah dari `'api'` ke `'bridge'`
2. **Fungsi baru**: `loadBridgeData()` untuk mengambil data dari localStorage
3. **Enhanced `handleSearch()`**: Dengan fallback otomatis ke Bridge data
4. **Mapping field** sesuai dengan struktur data warehouse dan inventory

## 🧪 Cara Testing

### 1. Tambah Data di Warehouse
```
// Buka: Bridge -> Warehouse
// Tambah entry baru dengan:
- Status: "Inventory/Warehouse"
- Jenis Dokumen Pabean: PIB
- Shipper: [nama shipper]
- Kode Barang: [kode]
- Nama Barang: [nama]
- Quantity Masuk: [jumlah]
- Satuan: [satuan]
- Nilai: [nilai]
- Kurs: IDR
```

### 2. Cek Laporan Barang Masuk
```
// Buka: Portal Pabean -> Laporan Pemasukan Barang
// Atau: /bridge/kepabeanan/inbound

// Data dari warehouse dengan status "Inventory/Warehouse" 
// akan otomatis tampil di laporan
```

### 3. Tambah Data di Inventory (Opsional)
```
// Inventory akan otomatis di-sync dari warehouse
// dengan status "Inventory/Warehouse"

// Atau bisa manual tambah di: Bridge -> Inventory
// dengan status_barang: "inventory/warehouse"
```

## ✅ Fitur yang Ditambahkan

1. **Auto-load Bridge Data**: Data warehouse dan inventory otomatis dimuat
2. **Real-time Filtering**: Filter berdasarkan tanggal, jenis dokumen, dan nama barang
3. **Duplikasi Prevention**: Mencegah data duplikat berdasarkan noPabean
4. **Summary Statistics**: Otomatis menghitung total dokumen, qty, dan nilai
5. **Data Source Indicator**: Menampilkan sumber data (API atau Bridge)
6. **Export Functions**: Support CSV, PDF, dan Print
7. **Fallback Handling**: Otomatis fallback ke Bridge data jika API gagal

## 📝 Catatan Penting

1. Data akan **HANYA TAMPIL** jika:
   - **Warehouse**: status = "Inventory/Warehouse"
   - **Inventory**: status_barang = "inventory/warehouse"

2. **Pencegahan Duplikasi**:
   - Jika item sudah ada dari warehouse (berdasarkan noPabean), 
     item dari inventory TIDAK akan ditambahkan lagi

3. **Priority Data Source**:
   - Priority 1: API Customs (jika tersedia)
   - Priority 2: Bridge Warehouse (status: Inventory/Warehouse)
   - Priority 3: Bridge Inventory (status_barang: inventory/warehouse)

## 🚀 Status Implementasi

- ✅ Mapping field selesai
- ✅ Filter criteria selesai
- ✅ Duplikasi prevention selesai
- ✅ Summary calculation selesai
- ✅ Data source indicator selesai
- ✅ Export functions sudah ada (CSV, PDF, Print)
- ✅ Auto-fallback ke Bridge data

## 📌 Next Steps (Opsional)

1. Tambah validasi tambahan untuk data quality
2. Tambah fitur sorting berdasarkan kolom
3. Tambah pagination untuk data yang banyak
4. Tambah fitur bulk export
5. Tambah fitur detail view per item

---

**Tanggal Implementasi**: 2025-12-03
**Developer**: Kilo Code
**Status**: ✅ Complete