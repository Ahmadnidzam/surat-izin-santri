/* Pure helpers Surat Izin (model & format). Classic <script> di browser
   (window.Surat) + CommonJS di Node test (module.exports). TANPA DOM. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Surat = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh',
    'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
    'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function terbilang(n) {
    n = Number(n);
    if (!Number.isInteger(n) || n < 1) return '';
    if (n <= 11) return SATUAN[n];
    if (n < 20) return terbilang(n - 10) + ' belas';
    if (n < 100) {
      var puluh = Math.floor(n / 10);
      var sisa = n % 10;
      return (SATUAN[puluh] + ' puluh' + (sisa ? ' ' + SATUAN[sisa] : '')).trim();
    }
    return String(n);
  }

  function parseISO(iso) {
    if (iso instanceof Date) return iso;
    var parts = String(iso).split('-').map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function formatTanggalID(iso) {
    if (!iso) return '';
    var dt = parseISO(iso);
    if (isNaN(dt.getTime())) return '';
    return dt.getDate() + ' ' + BULAN[dt.getMonth()] + ' ' + dt.getFullYear();
  }

  function formatRentang(isoMulai, isoSelesai) {
    if (!isoMulai || !isoSelesai) return '';
    var a = parseISO(isoMulai), b = parseISO(isoSelesai);
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return '';
    var sameYear = a.getFullYear() === b.getFullYear();
    var sameMonth = sameYear && a.getMonth() === b.getMonth();
    if (sameMonth) return a.getDate() + ' s/d ' + formatTanggalID(isoSelesai);
    if (sameYear) return a.getDate() + ' ' + BULAN[a.getMonth()] + ' s/d ' + formatTanggalID(isoSelesai);
    return formatTanggalID(isoMulai) + ' s/d ' + formatTanggalID(isoSelesai);
  }

  var KATEGORI = {
    sakit: 'sedang sakit dan memerlukan istirahat',
    lomba: 'akan mengikuti perlombaan ',
    kegiatan: 'akan mengikuti kegiatan ',
    keluarga: 'ada keperluan keluarga',
    lainnya: ''
  };

  function trim(v) { return (v == null ? '' : String(v)).trim(); }

  // form: {nama,kelas,asalSekolah,lamaHari,tglMulai,tglSelesai,detailAlasan,tempatSurat,tglSurat}
  function buildModel(form) {
    form = form || {};
    var hari = Number(form.lamaHari);
    return {
      nama: trim(form.nama),
      kelas: trim(form.kelas),
      asalSekolah: trim(form.asalSekolah),
      lamaTerbilang: (Number.isInteger(hari) && hari >= 1) ? (hari + ' (' + terbilang(hari) + ') hari') : '',
      rentangTanggal: formatRentang(form.tglMulai, form.tglSelesai),
      detailAlasan: trim(form.detailAlasan),
      tempatSurat: trim(form.tempatSurat),
      tglSuratFmt: formatTanggalID(form.tglSurat)
    };
  }

  return {
    terbilang: terbilang,
    parseISO: parseISO,
    formatTanggalID: formatTanggalID,
    formatRentang: formatRentang,
    BULAN: BULAN,
    KATEGORI: KATEGORI,
    buildModel: buildModel
  };
});
