/* Loader animasi nyamuk. Dipakai saat halaman memuat data dari server.
   Loader.html(pesan, { mini: true })  → string HTML (mini = versi kecil untuk daftar/bagian halaman) */
(function (w) {
  'use strict';

  // Nyamuk menghadap kanan. Sayap berkepak (kelas ld-wing), tubuh bergaris (abdomen).
  const MOSQUITO =
    '<svg class="ld-bob" viewBox="0 0 64 40" width="46" height="30" aria-hidden="true">' +
      '<defs><clipPath id="ld-ab"><ellipse cx="18" cy="23" rx="14" ry="4.6"/></clipPath></defs>' +
      // kaki
      '<g fill="none" stroke="#1e1b4b" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M32 26 27 33 23 38"/><path d="M36 26 36 34 34 39"/><path d="M40 25 45 32 49 36"/>' +
      '</g>' +
      // sayap (di belakang tubuh)
      '<g fill="#a78bfa" fill-opacity=".45" stroke="#6d4af0" stroke-width=".7">' +
        '<ellipse class="ld-wing ld-w2" cx="27" cy="13" rx="12" ry="3.4"/>' +
        '<ellipse class="ld-wing ld-w1" cx="30" cy="13" rx="11" ry="3.2"/>' +
      '</g>' +
      // abdomen bergaris
      '<g clip-path="url(#ld-ab)"><rect x="2" y="17" width="32" height="12" fill="#2e2a5e"/>' +
        '<g stroke="#e9e8ff" stroke-width="1.6"><path d="M9 17v12M14.5 17v12M20 17v12M25.5 17v12"/></g></g>' +
      // dada, kepala, mata, belalai, antena
      '<ellipse cx="35" cy="21" rx="7" ry="5.6" fill="#1e1b4b"/>' +
      '<circle cx="45" cy="21.5" r="4.2" fill="#1e1b4b"/>' +
      '<circle cx="46.6" cy="20.4" r="1.3" fill="#ef4444"/>' +
      '<path d="M48.5 23.5 61 30" stroke="#1e1b4b" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
      '<path d="M44 18 47 12M46.5 18.2 51 13.5" stroke="#1e1b4b" stroke-width=".9" stroke-linecap="round" fill="none"/>' +
    '</svg>';

  function html(msg, opt) {
    opt = opt || {};
    const text = msg == null ? 'Memuat data' : msg;
    return '<div class="ld' + (opt.mini ? ' mini' : '') + '" role="status" aria-live="polite">' +
      '<div class="ld-sky"><div class="ld-orbit"><div class="ld-mq">' + MOSQUITO + '</div></div></div>' +
      '<div class="ld-t">' + text + '<span class="ld-dots"><i>.</i><i>.</i><i>.</i></span></div></div>';
  }

  w.Loader = { html: html };

  // Tampil sejak halaman dibuka (sebelum app.js jalan & cek sesi ke server).
  const app = document.getElementById('app');
  if (app && !app.firstChild) app.innerHTML = '<div class="v">' + html('Memuat data') + '</div>';
})(window);
