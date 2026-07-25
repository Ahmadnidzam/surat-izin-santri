(function () {
  'use strict';
  var S = window.Surat;
  function $(id) { return document.getElementById(id); }

  var FIELDS = ['nama', 'kelas', 'asalSekolah', 'lamaHari', 'tglMulai',
    'tglSelesai', 'kategori', 'detailAlasan', 'tempatSurat', 'tglSurat'];
  var REQUIRED = ['nama', 'kelas', 'asalSekolah', 'lamaHari', 'tglMulai',
    'tglSelesai', 'detailAlasan', 'tempatSurat', 'tglSurat'];

  var lastUrl = null;
  var timer = null;

  function readForm() {
    var f = {};
    FIELDS.forEach(function (id) { f[id] = $(id).value; });
    return f;
  }

  function validate() {
    var f = readForm();
    var ok = REQUIRED.every(function (k) { return String(f[k]).trim() !== ''; });
    $('btn-download').disabled = !ok;
    return ok;
  }

  function buildDoc() {
    var model = S.buildModel(readForm());
    return window.SuratPDF.generate(model, { kop: window.SURAT_KOP });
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

  function onKategori() {
    $('detailAlasan').value = S.KATEGORI[$('kategori').value] || '';
    updatePreview();
    var el = $('detailAlasan');
    el.focus();
    try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {}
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
    $('tempatSurat').value = 'Bogor';
  }

  function safeName(v) {
    return (v || 'Santri').trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || 'Santri';
  }

  function download() {
    if (!validate()) return;
    var btn = $('btn-download');
    btn.classList.add('is-loading');
    btn.disabled = true;
    try {
      buildDoc().save('Surat-Izin-' + safeName($('nama').value) + '.pdf');
    } catch (e) {
      if (window.console) console.error(e);
      alert('Gagal membuat PDF. Coba lagi.');
    }
    btn.classList.remove('is-loading');
    validate();
  }

  function enterApp() {
    $('landing').hidden = true;
    $('app').hidden = false;
    $('action-bar').hidden = false;
    window.scrollTo(0, 0);
    updatePreview();
  }

  function backHome() {
    $('landing').hidden = false;
    $('app').hidden = true;
    $('action-bar').hidden = true;
    window.scrollTo(0, 0);
  }

  function init() {
    setDefaults();
    FIELDS.forEach(function (id) {
      var el = $(id);
      if (id === 'kategori') { el.addEventListener('change', onKategori); }
      else { el.addEventListener('input', schedulePreview); }
    });
    $('btn-start').addEventListener('click', enterApp);
    $('btn-back').addEventListener('click', backHome);
    $('btn-download').addEventListener('click', download);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
