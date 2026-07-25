const test = require('node:test');
const assert = require('node:assert');
const S = require('../src/surat.js');

test('terbilang: satuan & sebelas', () => {
  assert.equal(S.terbilang(1), 'satu');
  assert.equal(S.terbilang(3), 'tiga');
  assert.equal(S.terbilang(10), 'sepuluh');
  assert.equal(S.terbilang(11), 'sebelas');
});

test('terbilang: belasan & puluhan', () => {
  assert.equal(S.terbilang(12), 'dua belas');
  assert.equal(S.terbilang(19), 'sembilan belas');
  assert.equal(S.terbilang(20), 'dua puluh');
  assert.equal(S.terbilang(21), 'dua puluh satu');
  assert.equal(S.terbilang(30), 'tiga puluh');
});

test('terbilang: invalid -> string kosong', () => {
  assert.equal(S.terbilang(0), '');
  assert.equal(S.terbilang(-2), '');
  assert.equal(S.terbilang('abc'), '');
});

test('formatTanggalID', () => {
  assert.equal(S.formatTanggalID('2025-07-20'), '20 Juli 2025');
  assert.equal(S.formatTanggalID('2026-01-02'), '2 Januari 2026');
  assert.equal(S.formatTanggalID(''), '');
});

test('formatRentang: bulan+tahun sama -> ringkas', () => {
  assert.equal(S.formatRentang('2025-07-20', '2025-07-23'), '20 s/d 23 Juli 2025');
});

test('formatRentang: beda bulan tahun sama', () => {
  assert.equal(S.formatRentang('2025-07-28', '2025-08-02'), '28 Juli s/d 2 Agustus 2025');
});

test('formatRentang: beda tahun -> penuh keduanya', () => {
  assert.equal(S.formatRentang('2025-12-30', '2026-01-02'), '30 Desember 2025 s/d 2 Januari 2026');
});

const CONTOH = {
  nama: 'Ahmad Fauzi', kelas: 'X IPA', asalSekolah: 'MA Al-Fasyni',
  lamaHari: '3', tglMulai: '2025-07-20', tglSelesai: '2025-07-23',
  detailAlasan: 'akan mengikuti kegiatan Training Center di Cisarua, Bogor, Jawa Barat',
  tempatSurat: 'Bogor', tglSurat: '2025-07-20',
};

test('buildModel: field turunan', () => {
  const m = S.buildModel(CONTOH);
  assert.equal(m.nama, 'Ahmad Fauzi');
  assert.equal(m.lamaTerbilang, '3 (tiga) hari');
  assert.equal(m.rentangTanggal, '20 s/d 23 Juli 2025');
  assert.equal(m.tglSuratFmt, '20 Juli 2025');
});

test('buildModel: input kosong -> field aman', () => {
  const m = S.buildModel({});
  assert.equal(m.nama, '');
  assert.equal(m.lamaTerbilang, '');
  assert.equal(m.rentangTanggal, '');
});

test('KATEGORI: prefill', () => {
  assert.equal(S.KATEGORI.sakit, 'sedang sakit dan memerlukan istirahat');
  assert.equal(S.KATEGORI.lainnya, '');
});
