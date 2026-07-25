# Generator Surat Izin Santri — PP M. Thoha Al-Fasyni

Web app static (tanpa server/database) untuk membuat **Surat Keterangan Izin Sekolah**. Santri mengisi form, lalu men-download PDF. Kolom tanda tangan dikosongkan untuk ditandatangani Ketua Pengurus.

## Jalankan lokal

Buka `index.html` langsung di browser, **atau** (disarankan agar font & PDF konsisten) lewat server lokal:

```bash
python -m http.server 8000
# buka http://localhost:8000
```

## Jalankan test logika

```bash
node --test
```

## Deploy ke GitHub Pages

1. Push repo ini ke GitHub.
2. **Settings → Pages → Source:** branch `main`, folder `/ (root)` → Save.
3. Tunggu ~1 menit, situs tersedia di `https://<username>.github.io/<repo>/`.
4. Bagikan link ke santri (bisa dibuka dari HP).

## Cara kerja PDF

PDF dibuat **vektor** via jsPDF (`src/pdf.js`) — teks tajam & bisa di-select, file kecil (~80KB), tanpa html2canvas. Ukuran **Letter (612×792pt)**, cocok dengan template asli. Preview di layar = PDF asli (iframe), jadi WYSIWYG.

Kop/letterhead diambil dari template asli sebagai gambar (`assets/kop.jpg`, di-embed lewat `assets/kop-data.js`). Untuk mengganti kop, timpa `assets/kop.jpg` lalu regenerasi data URI-nya ke `assets/kop-data.js`.

## Ubah warna tema (tampilan app, bukan surat)

Edit variabel `--primary` (dan turunannya) di bagian `:root` pada `style.css`.
