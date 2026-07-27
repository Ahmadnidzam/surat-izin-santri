(function () {
  'use strict';
  var S = window.Surat;
  function $(id) { return document.getElementById(id); }

  var FIELDS = ['nama', 'kelas', 'asalSekolah', 'lamaHari', 'tglMulai',
    'tglSelesai', 'detailAlasan', 'tglSurat'];
  var REQUIRED = FIELDS; // semua field wajib
  var TEMPAT = 'Bogor';  // tempat surat selalu Bogor (input dihilangkan)

  var lastUrl = null;
  var timer = null;

  function readForm() {
    var f = {};
    FIELDS.forEach(function (id) { f[id] = $(id).value; });
    return f;
  }

  function markInvalid(id, bad) {
    var el = $(id);
    var field = el && el.closest ? el.closest('.field') : null;
    if (field) { field.classList.toggle('field--invalid', !!bad); }
  }

  function validate() {
    var f = readForm();
    var ok = true;
    REQUIRED.forEach(function (k) {
      var empty = String(f[k]).trim() === '';
      var bad = empty;
      if (k === 'lamaHari' && !empty) {
        var n = Number(f.lamaHari);
        bad = !(Number.isInteger(n) && n >= 1 && n <= 31);
      }
      if (bad) { ok = false; }
      // tandai merah hanya kalau terisi tapi salah (jangan merah saat masih kosong)
      markInvalid(k, bad && !empty);
    });
    // tanggal selesai tidak boleh sebelum tanggal mulai
    var dateBad = !!(f.tglMulai && f.tglSelesai && f.tglSelesai < f.tglMulai);
    if (dateBad) { ok = false; }
    markInvalid('tglSelesai', dateBad);
    $('date-error').hidden = !dateBad;
    $('btn-download').disabled = !ok;
    return ok;
  }

  function buildDoc() {
    var f = readForm();
    f.tempatSurat = TEMPAT; // selalu Bogor
    return window.SuratPDF.generate(S.buildModel(f), { kop: window.SURAT_KOP });
  }

  // Preview = PDF asli (WYSIWYG). Render ke iframe via blob URL.
  function updatePreview() {
    validate();
    try {
      var doc = buildDoc();
      var url = doc.output('bloburl');
      $('pdf-frame').src = url + '#toolbar=0&navpanes=0&view=FitH';
      if (lastUrl) { URL.revokeObjectURL(lastUrl); }
      lastUrl = url;
    } catch (e) { if (window.console) console.error(e); }
  }

  function schedulePreview() {
    clearTimeout(timer);
    timer = setTimeout(updatePreview, 300); // debounce ketikan
  }

  function today() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function setDefaults() {
    $('tglMulai').value = today();
    $('tglSelesai').value = today();
    $('tglSurat').value = today();
  }

  function safeName(v) {
    return (v || 'Santri').trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || 'Santri';
  }

  function download() {
    if (!validate()) return;
    var btn = $('btn-download');
    btn.classList.add('is-loading');
    btn.disabled = true;
    // defer agar spinner sempat ter-render sebelum kerja sinkron jsPDF
    requestAnimationFrame(function () {
      setTimeout(function () {
        try {
          buildDoc().save('Surat-Izin-' + safeName($('nama').value) + '.pdf');
        } catch (e) {
          if (window.console) console.error(e);
          alert('Gagal membuat PDF. Coba lagi.');
        }
        btn.classList.remove('is-loading');
        validate();
      }, 0);
    });
  }

  function openInNewTab() {
    if (!lastUrl) { updatePreview(); }
    if (lastUrl) { window.open(lastUrl, '_blank'); }
  }

  function enterApp() {
    $('landing').hidden = true;
    $('app').hidden = false;
    $('action-bar').hidden = false;
    window.scrollTo(0, 0);
    updatePreview();
    try { $('nama').focus(); } catch (e) {}
  }

  function backHome() {
    $('landing').hidden = false;
    $('app').hidden = true;
    $('action-bar').hidden = true;
    if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; $('pdf-frame').removeAttribute('src'); }
    window.scrollTo(0, 0);
    try { $('btn-start').focus(); } catch (e) {}
  }

  function init() {
    setDefaults();
    FIELDS.forEach(function (id) {
      $(id).addEventListener('input', schedulePreview);
    });
    $('btn-start').addEventListener('click', enterApp);
    $('btn-back').addEventListener('click', backHome);
    $('btn-download').addEventListener('click', download);
    $('btn-open').addEventListener('click', openInNewTab);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
