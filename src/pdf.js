/* Generate PDF Surat Izin — VECTOR via jsPDF, layout dicocokkan ke template asli
   (SURAT IZIN SANTRI PDF.pdf). Ukuran Letter (612x792pt), satuan pt. Kop = gambar
   letterhead asli (assets/kop-data.js). Body serif (Times) justify. */
(function (global) {
  'use strict';

  // Geometri dari template asli (pt)
  var PW = 612, PH = 792, ML = 85, CW = 445; // page size, margin kiri, lebar konten (kanan=530)
  var CENTER = 307.5;                   // tengah area konten (85..530)
  var LG = 20.7;                        // jarak antar-baris (baseline) template
  var FS = 12;                          // font body

  function jsPDFCtor() {
    if (global.jspdf && global.jspdf.jsPDF) return global.jspdf.jsPDF;
    if (global.jsPDF) return global.jsPDF;
    throw new Error('jsPDF tidak termuat');
  }

  function generate(model, opts) {
    opts = opts || {};
    var doc = new (jsPDFCtor())({ unit: 'pt', format: 'letter', orientation: 'portrait' });

    // ============ KOP (gambar letterhead asli, logo penuh) ============
    if (opts.kop) {
      try { doc.addImage(opts.kop, 'JPEG', 0, 26, 612, 110); } catch (e) {}
    }

    // ============ JUDUL ============
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    var t1 = 'SURAT KETERANGAN IZIN SEKOLAH';
    doc.text(t1, CENTER, 145, { align: 'center' });
    // garis bawah judul 1
    var t1w = doc.getTextWidth(t1);
    doc.setLineWidth(0.6);
    doc.line(CENTER - t1w / 2, 147.5, CENTER + t1w / 2, 147.5);
    doc.setFont('times', 'normal');
    doc.text('PONDOK PESANTREN M.THOHA AL-FASYNI', CENTER, 159, { align: 'center' });

    // ============ BODY ============
    doc.setFont('times', 'normal');
    doc.setFontSize(FS);
    var y = 207;

    function line(text) { doc.text(text || '', ML, y); y += LG; }
    function para(text) {
      var lines = doc.splitTextToSize(text || '', CW);
      for (var i = 0; i < lines.length; i++) {
        if (i < lines.length - 1) doc.text(lines[i], ML, y, { align: 'justify', maxWidth: CW });
        else doc.text(lines[i], ML, y);
        y += LG;
      }
    }

    line('Kepada Yth,');
    line('Bapak/Ibu Guru Wali Kelas');
    line('Di Tempat.');
    line("Assalamu'alaikum Warahmatullahi Wabarakatuh,");
    line('Dengan ini kami memohon izin kepada pihak sekolah agar santri kami:');
    y += LG; // baris kosong

    // data santri (label x85, ':' x185, nilai x205)
    function row(label, val) {
      doc.text(label, ML, y);
      doc.text(':', 185, y);
      // wrap nilai panjang agar tidak terpotong di tepi kanan (nilai mulai x=205, kanan=530)
      var lines = doc.splitTextToSize(String(val || ''), 530 - 205);
      doc.text(lines, 205, y);
      y += LG * Math.max(1, lines.length);
    }
    row('Nama', model.nama);
    row('Kelas', model.kelas);
    row('Asal Sekolah', model.asalSekolah);
    y += LG; // baris kosong

    para('Agar diperkenankan dan diizinkan untuk sementara tidak mengikuti kegiatan belajar di sekolah selama '
      + (model.lamaTerbilang || '') + ' dari Tanggal ' + (model.rentangTanggal || '') + '.');
    y += 11; // jarak antar-paragraf (setengah baris, spt template)
    para('Dikarenakan yang bersangkutan ' + (model.detailAlasan || '') + '.');
    y += 11;
    para('Demikian surat ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.');
    line("Wassalamu'alaikum Warahmatullahi Wabarakatuh.");
    y += 14;

    // ============ TANDA TANGAN ============
    // Jaga: blok ttd (termasuk nama penanda tangan) tidak boleh lepas dari halaman.
    // Kalau body terlalu panjang, pindahkan seluruh blok ttd ke halaman baru.
    var sigH = LG * 7 + 6;
    if (y + sigH > PH - 24) { doc.addPage(); y = 60; }
    // tanggal: kanan, italic
    doc.setFont('times', 'italic');
    doc.text((model.tempatSurat || '') + ', ' + (model.tglSuratFmt || ''), 530, y, { align: 'right' });
    y += LG * 2;
    doc.setFont('times', 'normal');
    doc.text('Hormat kami,', ML, y); y += LG;
    doc.text('Ketua Pengurus', ML, y);
    y += LG * 3; // ruang tanda tangan basah
    doc.text('M. Miftahul Nasution', ML, y);

    return doc;
  }

  var api = { generate: generate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.SuratPDF = api;
})(typeof window !== 'undefined' ? window : globalThis);
