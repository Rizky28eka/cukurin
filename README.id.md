<div align="right">

[English](README.md) · **Bahasa Indonesia**

</div>

# Cukurin: pemesanan, antrian walk-in, paket, dan komisi untuk barbershop atau salon

[![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=white)](#tech-stack)
[![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)](#tech-stack)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](#tech-stack)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](#tech-stack)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat-square&logo=whatsapp&logoColor=white)](#tech-stack)

Cukurin mengelola satu barbershop atau salon: jadwal per tukang cukur, antrian walk-in dengan estimasi tunggu, paket dan keanggotaan, komisi, stok produk, dan loyalitas pelanggan. Pelanggan memilih layanan dan tukang cukur, melihat slot yang benar-benar muat, lalu memesan. Pelanggan walk-in masuk antrian lewat kasir atau kode QR di toko. Staf melihat jadwal hari ini, memulai dan menutup layanan, dan sistem menghitung tagihan, komisi, dan stok.

**Bentuk produk:** aplikasi seluler untuk pelanggan, aplikasi seluler untuk staf (tukang cukur dan kasir), dan layanan backend dengan notifikasi push. Pelanggan dan staf hampir semuanya membawa ponsel, jadi pekerjaan terjadi di sana; tidak ada dasbor web terpisah pada lingkup awal.

## Daftar isi

- [Latar belakang](#latar-belakang)
- [Peran dan hak akses](#peran-dan-hak-akses)
- [Fitur](#fitur)
- [Manfaat](#manfaat)
- [Referensi desain](#referensi-desain)
- [Arsitektur](#arsitektur)
- [Tech stack](#tech-stack)
- [Model data](#model-data)
- [Alur utama](#alur-utama)
- [Keamanan dan keandalan](#keamanan-dan-keandalan)
- [Pengujian](#pengujian)
- [Fase pengembangan](#fase-pengembangan)
- [Penyesuaian](#penyesuaian)
- [Status](#status)
- [Memulai](#memulai)
- [Penulis](#penulis)

## Latar belakang

Pesanan datang lewat obrolan dan sering bentrok dengan pelanggan walk-in. Durasi layanan berbeda-beda (potong 30 menit, potong plus warna 2 jam), tetapi jadwal dipegang seolah semuanya sama. Pelanggan tidak datang tanpa kabar, tukang cukur menganggur, dan komisi akhir bulan dihitung manual dan diperdebatkan.

Satu kursi kosong selama satu jam adalah pendapatan yang hilang. Dengan slot yang menghormati durasi sebenarnya, estimasi tunggu yang jujur, dan kebijakan no-show yang tegas, pemanfaatan tukang cukur naik tanpa menambah kursi. Keanggotaan dan poin membuat pelanggan kembali, dan catatan komisi yang jelas menjaga tim tetap sepaham.

## Peran dan hak akses

Satu pemesan per instalasi (satu toko), bukan multi-tenant. Bila pemesan punya beberapa cabang, itu pertanyaan terbuka untuk pemilik dan tidak diputuskan di sini. Peran adalah kontrol akses di dalam satu toko, ditegakkan di server. Menyembunyikan menu di aplikasi bukan kontrol akses.

| Peran | Siapa | Boleh | Tidak boleh |
| --- | --- | --- | --- |
| **Pemilik** | Pemilik toko | Semuanya: layanan dan harga, tukang cukur dan jadwal, skema komisi, paket dan keanggotaan, refund dan pemakluman, laporan, pengguna, integrasi, cadangan, log audit | Menghapus atau mengubah log audit |
| **Kasir** | Staf meja depan | Membuat dan memindah pemesanan, mengelola antrian walk-in, membuka dan menutup transaksi, menerima pembayaran, menjual paket dan produk, menandai kedatangan dan no-show, mencetak atau membagikan struk | Melihat komisi semua tukang cukur, mengubah harga atau skema komisi, refund di atas batas tanpa pemilik, mengubah log audit |
| **Tukang cukur** | Tukang cukur atau penata rambut | Melihat jadwal dan antrian sendiri, memulai dan menyelesaikan layanan sendiri, menambah layanan atau produk ke transaksi sendiri (harga ditetapkan toko), melihat komisi sendiri, mengajukan ketersediaan sendiri | Melihat komisi atau rincian jadwal tukang cukur lain, melihat kontak pelanggan melebihi yang dibutuhkan layanan, mengubah harga |
| **Pelanggan** | Klien pengguna aplikasi | Melihat layanan dan slot, memesan, membayar, menjadwal ulang dan membatalkan sesuai aturan, masuk antrian, melihat riwayat, paket, poin, dan uang muka sendiri, menulis ulasan setelah kunjungan | Melihat data pelanggan lain, mengubah harga, mengulas tanpa kunjungan yang selesai |
| **Pengunjung publik** (tanpa login) | Siapa saja dengan QR toko | Melihat toko, layanan, harga, dan panjang antrian langsung; masuk antrian sebagai walk-in dengan nama dan nomor telepon | Melihat pemesanan atau data pribadi siapa pun |

Tindakan sensitif (refund, pemakluman no-show, pembebasan uang muka, penimpaan harga atau komisi, menghapus transaksi yang sudah ditutup, penyesuaian poin manual) wajib disertai alasan dan selalu ditulis ke log audit: siapa, apa, mengapa, dan kapan.

## Fitur

**Katalog layanan dan tukang cukur**
- Layanan dengan durasi, harga, kategori, dan jeda bersih-bersih (misalnya 5 menit); layanan gabungan menjumlahkan durasinya dan jeda dihitung sekali.
- Setiap tukang cukur punya daftar layanan yang bisa dikerjakan; pewarnaan rambut dan layanan serupa hanya muncul untuk tukang cukur yang tersertifikasi internal, dan layanan tanpa tukang cukur yang tersedia disembunyikan.
- Jadwal kerja mingguan, cuti, dan istirahat per tukang cukur; perubahan jadwal tidak memindahkan pemesanan yang ada tanpa persetujuan, dan konflik didaftar untuk diselesaikan kasir.
- Foto dan bio singkat tukang cukur, dan daftar harga yang bisa dibagikan.
- Perubahan harga layanan berlaku untuk pemesanan baru; pemesanan yang ada tetap memakai harga saat dibuat.

**Pemesanan**
- Slot dihitung dari durasi layanan terpilih ditambah jeda; slot yang tidak muat sebelum istirahat atau jam tutup tidak ditawarkan.
- Satu slot hanya bisa ditahan satu pelanggan: penahanan sementara 5 menit saat checkout, dilepas otomatis saat kedaluwarsa dan ditampilkan sebagai hitung mundur.
- Pilihan "tukang cukur mana saja": sistem memilih tukang cukur dengan beban teringan pada jam itu, dan pelanggan melihat siapa yang ditugaskan.
- Pemesanan untuk beberapa orang sekaligus (misalnya ayah dan anak) menahan dua tukang cukur pada waktu yang sama atau berurutan, dan salah satu orang bisa dibatalkan sendiri.
- Jadwal ulang dan batal mandiri sampai batas waktu yang ditetapkan pemilik; kasir bisa memindah pemesanan kapan saja dengan alasan.
- Pemesanan oleh kasir untuk walk-in atau telepon hanya butuh nama dan nomor telepon.
- Batas pemesanan beruntun per pelanggan, agar satu orang tidak memblokir seluruh hari seorang tukang cukur.

**Antrian walk-in**
- Nomor antrian lewat kasir atau QR; estimasi tunggu dihitung dari sisa durasi layanan yang berjalan dan pemesanan yang akan tiba.
- Pemesanan terjadwal didahulukan pada waktunya; walk-in mengisi celah, dan walk-in hanya ditawari tukang cukur yang bisa mengerjakan layanan yang dipilih.
- Pelanggan walk-in yang terlewat dipanggil dua kali, lalu dipindah ke ujung antrian satu kali; setelah itu dibatalkan.
- Estimasi diperbarui otomatis saat layanan molor dan dikirim sebagai push; pelanggan bisa keluar dari antrian dengan satu ketukan.
- QR toko menampilkan panjang antrian langsung dan estimasi tanpa login.

**Paket, keanggotaan, dan pembayaran**
- Paket kunjungan (misalnya 5 potong) dengan masa berlaku; sisa kunjungan berkurang saat layanan ditutup, bukan saat dipesan, dan paket bisa dibatasi pada layanan tertentu.
- Keanggotaan bulanan dengan batas pemakaian bulanan; kuota tidak menumpuk, dan jeda dibatasi.
- Pembayaran tunai, QRIS, dan transfer lewat adaptor; pembayaran digital diverifikasi dan idempoten; pembayaran terpisah (paket ditambah tunai) didukung.
- Satu transaksi bisa memuat beberapa layanan dan produk, dan ditutup hanya bila total dibayar atau dicatat belum dibayar dengan persetujuan pemilik.
- Struk sebagai tampilan di aplikasi, PDF, atau pesan WhatsApp.

**Kebijakan no-show**
- Pengingat push sehari sebelumnya dan 2 jam sebelumnya; pelanggan mengonfirmasi atau membatalkan dengan satu ketukan.
- Terlambat 15 menit tanpa kabar ditandai no-show dan slot dilepas ke antrian.
- Tiga no-show dalam 90 hari mewajibkan uang muka pada pemesanan berikutnya; uang muka hangus pada no-show lagi dan dikembalikan bila dibatalkan tepat waktu.
- Pemilik bisa memaklumi satu kasus, tercatat di log audit.

**Komisi dan stok produk**
- Komisi tukang cukur per layanan (persen atau tetap), termasuk bonus produk; dihitung saat transaksi dibayar.
- Layanan yang direfund atau dibatalkan setelah dibayar membalik komisinya, dan pembalikan tampak di rekap berikutnya.
- Rekap komisi per tukang cukur dan periode yang bisa dilihat tetapi tidak bisa diubah tukang cukur; penyesuaian adalah entri terpisah dengan alasan.
- Stok produk dengan level minimum dan peringatan; menjual produk mengurangi stok dalam transaksi yang sama, dan refund mengembalikannya.
- Penerimaan dan penyesuaian stok dengan alasan, dan stok opname sederhana.

**Ulasan dan loyalitas**
- Ulasan hanya setelah layanan ditutup, satu per kunjungan, dengan balasan pemilik; ulasan kasar bisa disembunyikan pemilik, dengan penyembunyian tercatat.
- Poin per rupiah yang dibelanjakan, tingkatan, dan penukaran; poin kedaluwarsa setelah periode yang dikonfigurasi, dan refund menghapus poin yang didapat darinya.
- Kode referral yang memberi hadiah kedua pihak setelah pelanggan baru menyelesaikan layanan pertama.

**Laporan**
- Okupansi per tukang cukur dan per jam, pendapatan per layanan dan per produk, tingkat no-show, tingkat kunjungan ulang, pemakaian paket dan keanggotaan, total komisi, dan nilai stok produk; ekspor CSV.
- Ringkasan harian yang bisa dikirim pemilik ke WhatsApp sendiri.

**Administrasi**
- Jam buka dan hari libur, kebijakan pembatalan dan no-show, templat pesan, dan integrasi dari aplikasi atau panel.
- Cadangan harian dengan retensi dan pemulihan yang terdokumentasi; log audit tak terubah yang bisa disaring menurut pengguna, tindakan, dan tanggal.

## Manfaat

**Untuk pemesan:** kursi terisi, no-show berkurang, dan komisi serta stok tanpa catatan manual.

**Untuk pelanggan:** tahu waktu dan tukang cukur yang pasti, tidak menunggu tanpa kepastian, dan poin yang jelas.

## Referensi desain

Mengikuti `../../refrensi-design/mobile/mobile-barbershop-booking.png`. Yang tampak dan dipinjam: aksen oranye pada tombol utama, tab aktif, dan kartu unggulan, di atas latar putih bersih; sudut membulat besar; layar sambutan dengan foto penuh dan dua tombol (Get Started, Skip for Now); beranda dengan sapaan, pencarian dengan ikon filter, kartu unggulan berperingkat, deretan ikon kategori layanan, dan kartu layanan populer dengan tombol tambah; bilah bawah lima tab (Home, Bookings, Favorites, Messages, Profile); layar detail dengan baris aksi (Call, Message, Direction, Services), pemilih tanggal horizontal, deretan jam, dan tombol lebar Book Appointment di bawah. Satu gambar ini sudah cukup; tidak ada gambar kedua. Aplikasi staf memakai gaya yang sama dengan daftar jadwal hari ini sebagai pengganti katalog.

## Arsitektur

```mermaid
flowchart LR
    A["Aplikasi pelanggan (Expo)"] --> C["API NestJS"]
    B["Aplikasi staf (Expo)"] --> C
    C --> D[("PostgreSQL")]
    C --> E["Antrian tugas"] --> F["Adaptor Expo Push, QRIS, WhatsApp"]
    C --> G["Penyimpanan objek<br/>foto"]
```

Aplikasi pelanggan dan staf berbagi satu proyek Expo pada kerangka (`mobile/`); keduanya bisa dipisah menjadi dua titik masuk menurut peran setelah layar-layarnya ada.

## Tech stack

Pelanggan dan staf hampir semuanya memegang ponsel, di toko atau di jalan, dengan sinyal seluler yang naik turun. Pengingat harus sampai tepat waktu, dan perebutan slot terakhir harus ditangani di server.

| Lapisan | Teknologi | Alasan |
| --- | --- | --- |
| Aplikasi pelanggan dan staf | React Native (Expo) | Satu basis kode untuk Android dan iOS; pelanggan memakai berbagai jenis ponsel. |
| Notifikasi | Expo Push dengan FCM dan APNs | Pengingat sehari sebelumnya, panggilan antrian, dan estimasi tunggu tanpa pelanggan membuka aplikasi. |
| Backend | NestJS (TypeScript) sebagai monolit modular | Modul pemesanan, antrian, dan komisi terpisah rapi; tipe bisa dipakai bersama aplikasi. |
| Database | PostgreSQL, satu database per pemesan | Kunci baris dan exclusion constraint rentang waktu mencegah slot ganda. Bukan multi-tenant. |
| Pekerjaan terjadwal | BullMQ atau pg-boss (belum dipasang) | Kedaluwarsa penahanan, pengingat, dan penandaan no-show. |
| Cache lokal aplikasi | MMKV dan antrian aksi ringan (belum dipasang) | Jadwal terakhir tetap terlihat saat sinyal turun; aksi ditolak dengan jelas saat offline. |
| Berkas | Penyimpanan objek kompatibel S3 | Foto layanan dan tukang cukur. |
| Integrasi | QRIS dan WhatsApp lewat adaptor | Bisa dimatikan lewat konfigurasi. |
| Tes | Vitest (backend dan logika aplikasi) | Tes cepat dan bisa diulang di CI. |

## Model data

Customer, Service, Barber, WorkSchedule, Leave, Booking, BookingItem, SlotHold, WalkInQueue, Package, Membership, QuotaUsage, Transaction, Payment, Commission, Product, StockMovement, Review, LoyaltyPoint, Referral, Deposit, Notification, User, Role, AuditLog.

## Alur utama

- **Pemesanan:** `ditahan` (5 menit), `terkonfirmasi`, `diingatkan`, `tiba`, `berlangsung`, `selesai`, `dibayar`. Cabang: `dibatalkan` (dengan atau tanpa pengembalian uang muka), `no-show`, `dijadwal ulang`.
- **Antrian walk-in:** `menunggu`, `dipanggil`, `berlangsung`, `selesai`, dengan cabang `terlewat` dan `dibatalkan`.
- **Transaksi:** `terbuka`, `dibayar` atau `belum dibayar (disetujui)`, `ditutup`; refund membuat entri pembalik komisi, stok, dan poin.
- **Paket:** `aktif`, `habis` atau `kedaluwarsa`; satu kunjungan dipakai saat layanan ditutup.
- Setiap perubahan status ditulis ke log audit.

## Keamanan dan keandalan

- Hak akses per peran diperiksa di server; tukang cukur tidak bisa membaca data pelanggan lain atau komisi tukang cukur lain.
- Login pelanggan dengan nomor telepon dan kode sekali pakai, dibatasi lajunya.
- Callback pembayaran diverifikasi tanda tangannya dan idempoten.
- Uang disimpan sebagai rupiah bilangan bulat, tidak pernah floating point.
- Pengingat dikirim minimal sekali dan tidak ganda; push yang gagal dicoba ulang lalu beralih ke WhatsApp bila diaktifkan.
- Penahanan slot dan pemesanan memakai constraint database, sehingga dua pelanggan tidak bisa mengambil slot yang sama bahkan saat berebut.
- Cadangan PostgreSQL harian terenkripsi dengan uji pemulihan berkala.

## Pengujian

- Tes unit untuk perhitungan slot, durasi gabungan (satu jeda), komisi dan pembaliknya, serta kuota paket dan keanggotaan.
- Tes konkurensi dua pelanggan berebut slot terakhir dan dua kasir menutup transaksi yang sama.
- Tes properti untuk estimasi antrian.
- Alur dari pemesanan sampai pembayaran, no-show, dan batal dengan uang muka.
- Kegagalan push dan callback pembayaran ganda.
- Tes izin untuk setiap peran terhadap setiap endpoint sensitif.
- Aplikasi di jaringan yang putus di tengah checkout.

## Fase pengembangan

1. Katalog, jadwal tukang cukur, pemesanan, dan pembayaran dasar.
2. Antrian walk-in, estimasi tunggu, dan notifikasi push.
3. Kebijakan no-show, uang muka, paket, dan keanggotaan.
4. Komisi, stok produk, ulasan, loyalitas, dan laporan.

## Penyesuaian

Nama usaha, logo, warna aksen, layanan dan durasi, jam buka, jeda bersih-bersih, batas pembatalan, aturan no-show, skema komisi, tingkatan poin, dan templat pesan, lewat konfigurasi, bukan dengan mengubah kode inti. Satu pemesan per instalasi, bukan multi-tenant.

## Status

Kerangka proyek sudah terpasang dan berhasil dibuild: API NestJS (`backend/`) dan aplikasi Expo (React Native) (`mobile/`) dengan tes awal yang lulus dan CI. Lapisan database, notifikasi push, dan fitur belum diimplementasikan. Bundel Android terbukti bisa dibuild; aplikasi belum dijalankan di perangkat atau simulator.

## Memulai

### Prasyarat

- Node.js 24+ dan npm
- PostgreSQL 16+ (dibutuhkan setelah lapisan database ditambahkan; tidak perlu untuk menjalankan kerangka)
- Untuk menjalankan aplikasi: aplikasi Expo Go di ponsel, atau emulator Android atau simulator iOS

### 1. Backend (API)

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev          # http://localhost:3000
```

### 2. Aplikasi seluler

```bash
cd mobile
npm install
npm start                  # membuka server pengembangan Expo; pindai QR dengan Expo Go
```

### Tes

```bash
cd backend && npm test && npm run test:e2e && npm run build
cd mobile && npm test && npm run typecheck && npm run build
```

### Penerapan

Jalankan API dengan Node.js di belakang Nginx dan database PostgreSQL. Rilis aplikasi dibangun dengan perkakas Expo. Kontainerisasi dibuat manual di VPS dan bukan bagian repositori ini.

## Penulis

**Rizky Eka Haryadi**  
[GitHub](https://github.com/Rizky28eka) · [LinkedIn](https://www.linkedin.com/in/rizky28eka/) · [Portfolio](https://heyeka.io)
