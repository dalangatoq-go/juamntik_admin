/* UMANTIK Warakas - PWA Admin Pusat. Semua data berasal dari API (lihat api.js & README). */
(function () {
  'use strict';
  const cfg = window.APP_CONFIG, api = window.Api, ic = window.ic;
  const TAT = cfg.TATANAN;
  const $ = function (s) { return document.querySelector(s); };
  const IMG = function (n) { return cfg.ASSET_PATH + 'img/' + n; };

  /* ===== UTIL ===== */
  const esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  const fm = function (n) { return String(n).replace('.', ','); };
  const tgl = function (d) {
    return (d ? new Date(d) : new Date()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const isoToday = function () {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const deb = function (fn, ms) {
    let t; ms = ms || 300;
    return function () { const a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); };
  };
  const empty = function (t) { return '<div class="em">' + t + '</div>'; };
  const pairs = function (l) { return (l.tatanan || []).map(function (x) { return [+x.dikunjungi || 0, +x.ada_jentik || 0]; }); };
  const tot = function (t) {
    const d = t.reduce(function (a, x) { return a + x[0]; }, 0), p = t.reduce(function (a, x) { return a + x[1]; }, 0);
    return { d: d, p: p, n: d - p, abj: d ? +((d - p) / d * 100).toFixed(1) : 0 };
  };

  function toast(m) {
    const t = $('#ts'); if (!t) return;
    t.textContent = m; t.style.display = 'block';
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.style.display = 'none'; }, 2600);
  }
  function modal(h) { $('#mb').innerHTML = h; $('#mo').classList.add('on'); }
  function closeM() { $('#mo').classList.remove('on'); }
  function dlCSV(name, rows) {
    const csv = '﻿' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('Berkas ' + name + ' diunduh');
  }
  function busy(btn, on) { if (btn) btn.disabled = !!on; }
  const errMsg = function (e) { return (e && e.message) || 'Terjadi kesalahan.'; };

  /* ===== STATE ===== */
  const S = { page: 'login', arg: null, st: [], user: null, q: '', f: '', rw: '', ko: '', sort: '', asc: 1, tab: 'mingguan', ps: 'hari_ini', tanggal: isoToday() };
  let D = null;                 // data halaman aktif
  let B = { pesan: 0 };         // badge navigasi
  let seq = 0;                  // penjaga respons usang
  // Backend: tulis data koordinator/pengaturan/pengguna hanya untuk Administrator (Operator = baca saja).
  const isAdmin = function () { return !!S.user && S.user.jabatan === 'Administrator'; };

  /* ===== KOMPONEN ===== */
  const hd = function (title, gr) {
    return '<div class="hd"><div class="br"><img class="lg" src="' + IMG('logo.png') + '" alt="Logo"><div class="t"><b>Pusat Data Pemantauan Jentik</b>Kelurahan Warakas</div><img class="av" src="' + IMG('av.jpg') + '" alt=""></div>' +
      (gr ? '<div class="gr">Selamat Datang,<b>' + esc(S.user ? S.user.nama : '') + '</b>Pantau • Kelola • Tingkatkan</div>' : '') +
      (title ? '<div class="bk"><button data-act="back" aria-label="Kembali">' + ic('back') + '</button>' + esc(title) + '</div>' : '') + '</div>';
  };
  const TABOF = { home: 'home', rw: 'laporan', pantau: 'laporan', pesan: 'pesan', chat: 'pesan', bantuan: 'bantuan', profil: 'profil' };
  const NAV = [['home', 'Beranda', 'home'], ['rw', 'Laporan', 'bars'], ['pesan', 'Pesan', 'chat'], ['bantuan', 'Bantuan', 'help'], ['profil', 'Profil', 'user']];
  function navHtml() {
    const on = TABOF[S.page] || 'home';
    return '<nav>' + NAV.map(function (t) {
      return '<a class="' + ((TABOF[t[0]] || t[0]) === on ? 'on' : '') + '" data-act="tab" data-p="' + t[0] + '">' + ic(t[2], 26) + t[1] +
        (t[0] === 'pesan' && B.pesan ? '<span class="bd">' + B.pesan + '</span>' : '') + '</a>';
    }).join('') + '</nav>';
  }
  const errView = function (title, e) {
    return hd(title) + '<div class="c"><div class="er">' + esc(errMsg(e)) + '</div><button class="btn" style="margin-top:10px" data-act="reload">' + ic('ref', 16) + ' Coba lagi</button></div>';
  };

  /* ===== NAVIGASI & RENDER ===== */
  function resetFilters() { S.q = S.f = S.rw = S.ko = ''; S.sort = ''; S.asc = 1; }
  function go(p, a) { S.st.push([S.page, S.arg]); S.page = p; S.arg = a; resetFilters(); history.pushState({}, ''); draw(); }
  function back() { if (S.st.length) { const x = S.st.pop(); S.page = x[0]; S.arg = x[1]; draw(); } }
  function tab(p) { S.st = []; S.page = p; S.arg = null; resetFilters(); draw(); }
  window.addEventListener('popstate', function () { if (S.page !== 'login' && S.st.length) back(); });

  function shell(inner) {
    const l = S.page === 'login';
    $('#app').innerHTML = '<div class="v" id="vw">' + inner + '</div>' + (l ? '' : navHtml()) + '<div id="mo"><div id="mb"></div></div><div id="ts"></div>';
  }
  function setView(html) { const v = $('#vw'); if (v) v.innerHTML = html; }
  function rerender() { if (D !== null) setView(PG[S.page].view(D)); }

  async function draw() {
    const my = ++seq;
    if (!S.user && S.page !== 'login') S.page = 'login';
    const p = PG[S.page];
    D = null;
    if (!p.load) { shell(p.view()); return; }
    shell(window.Loader.html('Memuat data'));
    try {
      const d = await p.load();
      if (my !== seq) return;
      D = d; setView(p.view(d));
    } catch (e) {
      if (my !== seq) return;
      setView(errView(p.title, e));
    }
    refreshBadges();
  }
  async function refreshBadges() {
    if (!S.user) return;
    try {
      const b = await api.get('/badge');
      B = { pesan: (b && b.pesan_belum_dibaca) || 0 };
      const n = $('nav'); if (n) n.outerHTML = navHtml();
    } catch (e) { /* badge bersifat tambahan */ }
  }
  window.addEventListener('um:unauthorized', function () {
    S.user = null; S.page = 'login'; S.st = []; draw(); toast('Sesi berakhir, silakan masuk kembali.');
  });

  /* ===== HALAMAN ===== */
  const PG = {};

  /* --- Login --- */
  PG.login = {
    view: function () {
      return '<div class="lg0"><img src="' + IMG('logo.png') + '" style="height:96px" alt="Logo"><h2 style="margin-top:6px">Pusat Data<br>Pemantauan Jentik</h2><div>Kelurahan Warakas</div>' +
        '<div class="card"><img src="' + IMG('mos.jpg') + '" style="height:80px;border-radius:50%;margin-top:-52px;border:4px solid #fff" alt=""><h2>Selamat Datang</h2><div style="color:#5b43e6">Silakan login untuk mengakses aplikasi</div>' +
        '<div class="ip">' + ic('mail') + '<input id="em" type="email" placeholder="Email" autocomplete="username" data-enter="login"></div>' +
        '<div class="ip">' + ic('lock') + '<input id="pw" type="password" placeholder="Password" autocomplete="current-password" data-enter="login"><button type="button" data-act="togglePw" aria-label="Tampilkan password">' + ic('eye') + '</button></div>' +
        '<div class="er" id="le" style="margin-top:6px" role="alert"></div>' +
        '<button class="btn" id="lb" style="width:100%;margin-top:10px;border-radius:24px;padding:14px" data-act="login">' + ic('out') + ' Masuk</button></div>' +
        '<img src="' + IMG('kader.jpg') + '" style="width:100%;margin-top:auto" alt=""><div style="background:#4338ca;width:100%;padding:8px;font-size:12px">© 2026 Kelurahan Warakas Jakarta Utara</div></div>';
    }
  };

  /* --- Beranda --- */
  const MENU = [
    ['koor', 'Daftar Koordinator Wilayah', 'Kelola data koordinator dan wilayah'],
    ['pantau', 'Pusat Pemantauan Data Laporan', 'Lihat & pantau laporan kader'],
    ['kinerja', 'Kinerja Kader', 'Pantau dan analisis kinerja kader'],
    ['set', 'Pengaturan Aplikasi', 'Atur konfigurasi aplikasi'],
    ['notif', 'Notifikasi & Informasi', 'Pengumuman dan pemberitahuan'],
    ['rekap', 'Laporan & Rekap', 'Unduh laporan lengkap'],
    ['bantuan', 'Bantuan & Panduan', 'Panduan penggunaan dan FAQ'],
    ['tentang', 'Tentang Aplikasi', 'Informasi aplikasi dan versi']
  ];
  PG.home = {
    title: 'Beranda',
    load: function () { return api.get('/dashboard'); },
    view: function (d) {
      const un = d.notifikasi_belum_dibaca || 0;
      return hd('', 1) +
        '<div class="c st"><div>Total Kader<b>' + (d.total_kader || 0) + '</b><small>Orang</small></div><div>Total RW<b>' + (d.total_rw || 0) + '</b><small style="color:#16a34a">RW</small></div><div>Laporan Hari Ini<b>' + (d.laporan_hari_ini || 0) + '</b><small>Data</small></div></div>' +
        '<div class="g2">' + MENU.map(function (m, i) {
          return '<div class="mc" data-act="go" data-p="' + m[0] + '"><img src="' + IMG('m' + (i + 1) + '.jpg') + '" alt=""><div><b>' + m[1] + '</b>' + m[2] + '</div><i>' + ic('chev', 12) + '</i>' +
            (m[0] === 'notif' && un ? '<span class="bd" style="left:30px;top:6px">' + un + '</span>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="ban"><span style="color:#16a34a">' + ic('ok', 40) + '</span><div><b>Sistem Berjalan Normal</b><br><i style="color:#2740d8;font-size:12px">Terakhir diperbarui: ' + esc(tgl(d.diperbarui)) + '</i></div><img src="' + IMG('mos.jpg') + '" alt=""></div>';
    }
  };

  /* --- Koordinator --- */
  const KSTAT = ['Aktif', 'Cuti', 'Nonaktif'];
  const koorList = function (L) {
    return L.length ? L.map(function (k) {
      return '<div class="row"><span class="ci">' + esc((k.nama || '?')[0]) + '</span><div><b>' + esc(k.nama) + '</b><small>RW ' + k.rw_dari + '-' + k.rw_sampai + ' • ' + (k.jumlah_kader || 0) + ' kader binaan</small><span class="pill ' + (k.status === 'Aktif' ? 'ok' : 'wr') + '">' + esc(k.status) + '</span></div>' +
        '<button class="btn o s" data-act="dKoor" data-id="' + k.id + '" aria-label="Detail">' + ic('eye', 16) + '</button>' +
        (isAdmin() ? '<button class="btn o s" data-act="fKoor" data-id="' + k.id + '" aria-label="Ubah">' + ic('edit', 16) + '</button>' +
        '<button class="btn r s" data-act="xKoor" data-id="' + k.id + '" aria-label="Hapus">' + ic('trash', 16) + '</button>' : '') + '</div>';
    }).join('') : empty('Koordinator tidak ditemukan');
  };
  PG.koor = {
    title: 'Daftar Koordinator Wilayah',
    load: function () { return api.get('/koordinator', { q: S.q, status: S.f }); },
    view: function (L) {
      return hd(PG.koor.title) + '<div class="fl"><input placeholder="Cari koordinator" value="' + esc(S.q) + '" data-in="koorQ"><select data-ch="koorF"><option value="">Semua status</option>' +
        KSTAT.map(function (s) { return '<option ' + (S.f === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select>' + (isAdmin() ? '<button class="btn" style="flex:1 1 100%" data-act="fKoor">' + ic('plus', 18) + ' Tambah Koordinator</button>' : '') + '</div><div class="c" id="lk">' + koorList(L) + '</div>';
    }
  };
  async function reloadKoor() {
    const lk = $('#lk'); if (lk) lk.innerHTML = window.Loader.html('Memuat', { mini: true });
    try { D = await api.get('/koordinator', { q: S.q, status: S.f }); const e = $('#lk'); if (e) e.innerHTML = koorList(D); }
    catch (e) { toast(errMsg(e)); }
  }
  const koorFind = function (id) { return (Array.isArray(D) ? D : []).find(function (k) { return String(k.id) === String(id); }); };

  /* --- Pusat Pemantauan --- */
  const lapRows = function () {
    const R = ((D && D.lap && D.lap.items) || []).map(function (i) { return { i: i, t: i.tatanan ? tot(pairs(i)) : null }; });
    if (S.sort) {
      const k = S.sort;
      R.sort(function (a, b) {
        if (k === 'nama') return S.asc * a.i.kader_nama.localeCompare(b.i.kader_nama);
        return S.asc * (((a.t || {})[k] == null ? -1 : a.t[k]) - ((b.t || {})[k] == null ? -1 : b.t[k]));
      });
    }
    return R;
  };
  const lapTable = function () {
    const R = lapRows();
    const t = R.length ? '<div class="tw"><table><tr><th>No</th><th data-act="sort" data-k="nama" data-s>Nama</th><th>RW</th><th data-act="sort" data-k="d" data-s>Diperiksa</th><th data-act="sort" data-k="p" data-s>Jentik (+)</th><th data-act="sort" data-k="abj" data-s>ABJ</th><th>Status</th><th>Aksi</th></tr>' +
      R.map(function (r, n) {
        return '<tr><td>' + (n + 1) + '</td><td>' + esc(r.i.kader_nama) + '</td><td>' + esc(r.i.rw) + '</td>' + (r.t ?
          '<td>' + r.t.d + '</td><td>' + r.t.p + '</td><td>' + fm(r.t.abj) + '%</td><td><span class="pill ' + (r.t.abj >= cfg.ABJ_TARGET ? 'ok' : 'wr') + '">' + (r.t.abj >= cfg.ABJ_TARGET ? 'Lengkap' : 'Perlu Cek') + '</span></td><td><button class="btn o s" data-act="dLap" data-id="' + r.i.kader_id + '">' + ic('eye', 14) + '<span class="tx"> Detail</span></button></td>' :
          '<td>-</td><td>-</td><td>-</td><td><span class="pill no">Belum masuk</span></td><td>-</td>') + '</tr>';
      }).join('') + '</table></div>' : empty('Data tidak ditemukan');
    return t + '<div class="em" style="padding:8px">Data diperbarui: ' + esc(tgl(D && D.lap && D.lap.diperbarui)) + '</div>';
  };
  const lapSummary = function () {
    const l = (D && D.lap) || {}, K = l.total_kader || 0, M = l.laporan_masuk || 0;
    return '<div>Kader<b>' + K + '</b></div><div style="background:#dcfce7">Laporan Masuk<b>' + M + '</b></div><div style="background:#fee2e2">Belum Masuk<b>' + Math.max(0, K - M) + '</b></div>';
  };
  const lapQuery = function () { return { tanggal: S.tanggal, rw: S.rw, koordinator_id: S.ko, q: S.q }; };
  PG.pantau = {
    title: 'Pusat Pemantauan Data Laporan',
    load: async function () {
      const r = await Promise.all([api.get('/laporan', lapQuery()), api.get('/koordinator')]);
      return { lap: r[0], ko: r[1] };
    },
    view: function (d) {
      let rwOpt = '';
      for (let i = 1; i <= cfg.RW_MAX; i++) rwOpt += '<option value="' + i + '" ' + (String(S.rw) === String(i) ? 'selected' : '') + '>RW ' + i + '</option>';
      return hd(PG.pantau.title) + '<div class="fl"><input type="date" value="' + esc(S.tanggal) + '" max="' + isoToday() + '" data-ch="lapTgl"><select data-ch="lapRw"><option value="">Semua RW</option>' + rwOpt + '</select>' +
        '<select data-ch="lapKo"><option value="">Semua koordinator</option>' + (d.ko || []).map(function (k) { return '<option value="' + k.id + '" ' + (String(S.ko) === String(k.id) ? 'selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select>' +
        '<input placeholder="Cari kader" value="' + esc(S.q) + '" data-in="lapQ"></div><div class="sm" id="sm">' + lapSummary() + '</div>' +
        '<div class="c" style="padding:0"><div class="th"><span>Laporan Pemantauan Jentik</span><button class="btn s" style="background:#fff;color:#4338ca" data-act="expLap">' + ic('dl', 14) + ' Unduh</button></div><div id="pt">' + lapTable() + '</div></div>';
    }
  };
  async function reloadLap() {
    try {
      D.lap = await api.get('/laporan', lapQuery());
      const a = $('#sm'), b = $('#pt'); if (a) a.innerHTML = lapSummary(); if (b) b.innerHTML = lapTable();
    } catch (e) { toast(errMsg(e)); }
  }
  const lapItem = function (kid) { return ((D && D.lap && D.lap.items) || []).find(function (i) { return String(i.kader_id) === String(kid); }); };
  const lapCSVHead = ['No', 'Nama', 'RW'].concat(TAT.reduce(function (a, t) { return a.concat([t + ' Dikunjungi', t + ' Ada Jentik']); }, []), ['Total Diperiksa', 'Jentik (+)', 'Jentik (-)', 'ABJ %']);

  /* --- Rekap per RW (tab Laporan) --- */
  PG.rw = {
    title: 'Laporan Pemantauan',
    load: function () { return api.get('/laporan/rekap-rw', { tanggal: S.tanggal }); },
    view: function (d) {
      const R = (d.items || []).map(function (r) { return { rw: r.rw, d: +r.diperiksa || 0, p: +r.positif || 0, pc: r.diperiksa ? +(r.positif / r.diperiksa * 100).toFixed(1) : 0 }; });
      const M = d.laporan_masuk || 0, K = d.total_kader || 0;
      const worse = R.some(function (r) { return r.pc >= cfg.WASPADA_PCT; });
      return hd() + '<div style="display:flex;gap:10px;align-items:center;margin:4px 14px"><span class="ci" style="width:54px;height:54px;background:#5b43e6;color:#fff">' + ic('bars', 28) + '</span><div><b style="font-size:20px">Laporan Pemantauan</b><br><small>Data laporan jentik dari seluruh wilayah</small></div></div>' +
        '<div class="fl"><input type="date" value="' + esc(S.tanggal) + '" max="' + isoToday() + '" data-ch="rwTgl"><select data-ch="rwRw"><option value="">Semua Wilayah</option>' +
        R.map(function (r) { return '<option ' + (String(S.rw) === String(r.rw) ? 'selected' : '') + ' value="' + r.rw + '">RW ' + r.rw + '</option>'; }).join('') +
        '</select><button class="btn" data-act="reload">' + ic('ref', 18) + ' Muat Ulang</button></div>' +
        '<div class="sm"><div>RW<b>' + R.length + '</b></div><div style="background:#dcfce7">Laporan<b>' + M + '</b></div><div style="background:#ede9fe">Kelengkapan<b>' + fm(K ? (M / K * 100).toFixed(1) : '0.0') + '%</b></div></div>' +
        '<div class="c" style="padding:0"><div class="th"><span>Rekap Laporan per RW</span><span class="pill" style="background:#fff4">Total: ' + R.length + ' RW</span></div><div class="tw"><table><tr><th>No</th><th>Nama RW</th><th>Diperiksa</th><th>Positif</th><th>Persentase</th><th>Status</th></tr>' +
        R.filter(function (r) { return !S.rw || String(r.rw) === String(S.rw); }).map(function (r, i) {
          return '<tr><td>' + (i + 1) + '</td><td>RW ' + String(r.rw).padStart(2, '0') + '</td><td>' + r.d + '</td><td>' + r.p + '</td><td>' + fm(r.pc) + '%<div class="pb"><i style="width:' + Math.min(100, r.pc * 5) + '%"></i></div></td><td><span class="pill ' + (r.pc < cfg.WASPADA_PCT ? 'ok' : 'wr') + '">' + (r.pc < cfg.WASPADA_PCT ? 'Aman' : 'Waspada') + '</span></td></tr>';
        }).join('') + '</table></div><div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px"><small>Diperbarui: ' + esc(tgl(d.diperbarui)) + '</small><button class="btn o s" data-act="go" data-p="pantau">Lihat Detail ' + ic('chev', 12) + '</button></div></div>' +
        '<div class="ban"><span style="color:#16a34a">' + ic('ok', 40) + '</span><div><b>Wilayah Kelurahan Warakas</b><br>Dalam Kondisi <b style="color:' + (worse ? '#b45309' : '#16a34a') + '">' + (worse ? 'Perlu Waspada' : 'Aman') + '</b></div><img src="' + IMG('mos.jpg') + '" alt=""></div>';
    }
  };

  /* --- Kinerja --- */
  PG.kinerja = {
    title: 'Kinerja Kader',
    load: function () { return api.get('/kinerja'); },
    view: function (d) {
      const K = d.kader || [], W = d.wilayah || [], r = d.ringkasan || {};
      const mx = Math.max.apply(null, K.map(function (x) { return x.kunjungan || 0; }).concat([1]));
      const bar = function (v, m, c) { return '<div class="pb" style="height:10px;flex:1"><i style="width:' + Math.min(100, (v || 0) / m * 100) + '%;background:' + (c || '#6d4af0') + '"></i></div>'; };
      return hd(PG.kinerja.title) +
        '<div class="sm"><div>Kunjungan<b>' + (r.kunjungan || 0) + '</b></div><div>Laporan<b>' + (r.laporan || 0) + '</b></div><div>Rata Tepat Waktu<b>' + (r.rata_tepat_waktu || 0) + '%</b></div></div>' +
        '<div class="c"><b>Aktivitas & Kunjungan per Kader</b>' + (K.length ? K.map(function (x) { return '<div class="row" style="padding:6px 0"><span style="width:104px;font-size:12px">' + esc(x.nama) + '</span>' + bar(x.kunjungan, mx) + '<b style="width:28px;text-align:right">' + (x.kunjungan || 0) + '</b></div>'; }).join('') : empty('Belum ada data')) + '</div>' +
        '<div class="c"><b>Ketepatan Waktu & Kelengkapan</b>' + K.map(function (x) { return '<div style="font-size:12px;margin-top:8px">' + esc(x.nama) + '</div><div style="display:flex;gap:6px;align-items:center">' + bar(x.tepat_waktu, 100, '#22c55e') + '<small>' + (x.tepat_waktu || 0) + '%</small>' + bar(x.kelengkapan, 100, '#3b82f6') + '<small>' + (x.kelengkapan || 0) + '%</small></div>'; }).join('') + '<small>Hijau: tepat waktu • Biru: kelengkapan</small></div>' +
        '<div class="c"><b>Perbandingan Antarwilayah (ABJ)</b>' + (W.length ? W.map(function (c) { const a = +c.abj || 0; return '<div class="row"><div>RW ' + c.rw_dari + '-' + c.rw_sampai + '<small>' + esc(c.koordinator) + '</small></div>' + bar(a, 100, a >= 90 ? '#22c55e' : '#f59e0b') + '<b>' + fm(a) + '%</b></div>'; }).join('') : empty('Belum ada data')) + '</div>';
    }
  };

  /* --- Notifikasi --- */
  PG.notif = {
    title: 'Notifikasi & Informasi',
    load: function () { return api.get('/notifikasi'); },
    view: function (N) {
      return hd(PG.notif.title) + '<div class="fl"><button class="btn o" style="flex:1 1 100%" data-act="bacaSemua">Tandai semua dibaca</button></div><div class="c">' +
        (N.length ? N.map(function (n) {
          return '<div class="row" data-act="nDetail" data-id="' + n.id + '" style="cursor:pointer"><span class="ci" style="' + (n.dibaca ? '' : 'background:#4f46e5;color:#fff') + '">' + ic('help', 18) + '</span><div><b style="font-weight:' + (n.dibaca ? 500 : 700) + '">' + esc(n.judul) + '</b><small>' + esc(n.waktu) + ' • ' + (n.dibaca ? 'Dibaca' : 'Belum dibaca') + '</small></div></div>';
        }).join('') : empty('Tidak ada notifikasi')) + '</div>';
    }
  };

  /* --- Laporan & Rekap --- */
  const RTAB = [['mingguan', 'Mingguan'], ['bulanan', 'Bulanan'], ['rw', 'Per RW'], ['koordinator', 'Per Koordinator'], ['kelurahan', 'Seluruh Kelurahan']];
  const RPER = [['hari_ini', 'Hari ini'], ['minggu_ini', 'Minggu ini'], ['bulan_ini', 'Bulan ini'], ['tahun_ini', 'Tahun ini']];
  const rekapRows = function (L) {
    return (L || []).map(function (r) { const d = +r.diperiksa || 0, p = +r.positif || 0; return [r.kelompok, d, p, d ? +((d - p) / d * 100).toFixed(1) : 0]; });
  };
  const rekapTable = function (rows) {
    return rows.length ? '<table><tr><th>Kelompok</th><th>Diperiksa</th><th>Jentik (+)</th><th>ABJ</th></tr>' + rows.map(function (r) { return '<tr><td style="text-align:left">' + esc(r[0]) + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + fm(r[3]) + '%</td></tr>'; }).join('') + '</table>' : empty('Belum ada data');
  };
  const labelOf = function (list, code) { return (list.find(function (x) { return x[0] === code; }) || [code, code])[1]; };
  PG.rekap = {
    title: 'Laporan & Rekap',
    load: function () { return api.get('/rekap', { kelompok: S.tab, periode: S.ps }); },
    view: function (d) {
      return hd(PG.rekap.title) + '<div class="tabs">' + RTAB.map(function (t) { return '<button class="' + (S.tab === t[0] ? 'on' : '') + '" data-act="rekapTab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="fl"><select data-ch="rekapPer">' + RPER.map(function (p) { return '<option value="' + p[0] + '" ' + (S.ps === p[0] ? 'selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select><button class="btn" data-act="expRekap">' + ic('dl', 16) + ' Unduh</button></div>' +
        '<div class="c"><b>Pratinjau Rekap ' + labelOf(RTAB, S.tab) + ' (' + labelOf(RPER, S.ps) + ')</b><div class="tw" style="margin-top:8px">' + rekapTable(rekapRows(d.items)) + '</div></div>';
    }
  };

  /* --- Pesan --- */
  PG.pesan = {
    title: 'Pesan',
    load: function () { return api.get('/pesan'); },
    view: function (L) {
      return hd() + '<div class="c">' + (L.length ? L.map(function (p) {
        return '<div class="row" data-act="go" data-p="chat" data-a="' + p.id + '" style="cursor:pointer"><span class="ci">' + esc((p.nama || '?')[0]) + '</span><div><b>' + esc(p.nama) + '</b><small>' + esc(p.pesan_terakhir || '') + '</small></div>' + (p.belum_dibaca ? '<span class="bd" style="position:static">' + p.belum_dibaca + '</span>' : '') + '</div>';
      }).join('') : empty('Belum ada percakapan')) + '</div>';
    }
  };
  const chatMsgs = function (L) {
    return L.map(function (m) { return '<div class="bub ' + (m.dari_saya ? 'me' : 'th2') + '">' + esc(m.teks) + '<small>' + esc(m.waktu) + '</small></div>'; }).join('') || empty('Belum ada pesan');
  };
  PG.chat = {
    title: 'Pesan',
    load: function () { return api.get('/pesan/' + encodeURIComponent(S.arg)); },
    view: function (d) {
      return hd(d.nama) + '<div class="c" id="cm" style="min-height:240px">' + chatMsgs(d.pesan || []) + '</div><div class="fl" style="position:sticky;bottom:6px"><input id="mi" placeholder="Tulis pesan" maxlength="1000" data-enter="kirim" style="flex:1 1 70%"><button class="btn" style="flex:0 0 52px" data-act="kirim" aria-label="Kirim">' + ic('send', 18) + '</button></div>';
    }
  };

  /* --- Bantuan --- */
  const FAQ = [
    ['Cara mengisi laporan jentik', 'Isi Jumlah Dikunjungi dan Jumlah Ada Jentik untuk tiap tatanan. Jumlah ada jentik tidak boleh melebihi jumlah dikunjungi.'],
    ['Apa itu ABJ?', 'Angka Bebas Jentik = (Total diperiksa - Jentik positif) / Total diperiksa x 100%. Target minimal 95%.'],
    ['Tujuh tatanan', 'Rumah Tangga, Perkantoran, Sarana Pendidikan, Tempat Umum, Penjualan Makanan, Tempat Olahraga, Sarana Kesehatan.'],
    ['Status Aman / Waspada', 'Aman bila persentase jentik positif di bawah 10%; Waspada bila 10% atau lebih.'],
    ['Laporan belum masuk', 'Kader yang belum mengirim laporan ditandai "Belum masuk" di Pusat Pemantauan.']
  ];
  PG.bantuan = {
    view: function () {
      return hd('Bantuan & Panduan') + '<div class="c"><b>Panduan & FAQ</b>' + FAQ.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div>' +
        '<div class="c"><b>Cari Panduan</b><div id="as" style="margin:8px 0"><div class="bub th2">Ketik kata kunci, misalnya: ABJ, tatanan, laporan, status.</div></div><div style="display:flex;gap:8px"><input id="aq" placeholder="Ketik kata kunci" data-enter="cariFaq"><button class="btn" data-act="cariFaq" aria-label="Cari">' + ic('send', 18) + '</button></div></div>';
    }
  };

  /* --- Pengaturan --- */
  const toggle = function (key, label, on) {
    return '<div class="tg">' + label + '<input type="checkbox" data-ch="toggle" data-key="' + key + '" ' + (on ? 'checked' : '') + (isAdmin() ? '' : ' disabled') + '></div>';
  };
  PG.set = {
    title: 'Pengaturan Aplikasi',
    load: async function () {
      const r = await Promise.all([api.get('/pengaturan'), isAdmin() ? api.get('/pengguna') : Promise.resolve([])]);
      return { cfg: r[0] || {}, users: r[1] || [] };
    },
    view: function (d) {
      const s = d.cfg, me = S.user || {}, font = getFont();
      return hd(PG.set.title) +
        '<div class="c"><b>Akun</b><div class="row"><div>' + esc(me.nama) + '<small>' + esc(me.email) + '</small></div><button class="btn o s" data-act="eProf">Ubah</button></div></div>' +
        (isAdmin() ? '<div class="c"><b>Pengelolaan Pengguna</b>' + d.users.map(function (u) { return '<div class="row"><div>' + esc(u.nama) + '<small>' + esc(u.peran) + '</small></div>' + (String(u.id) !== String(me.id) ? '<button class="btn r s" data-act="xUser" data-id="' + u.id + '" aria-label="Hapus">' + ic('trash', 14) + '</button>' : '') + '</div>'; }).join('') + '<button class="btn o s" data-act="aUser">' + ic('plus', 14) + ' Tambah pengguna</button></div>' : '') +
        '<div class="c"><b>Hak Akses</b>' + (isAdmin() ? '' : '<small>Hanya Administrator yang dapat mengubah pengaturan.</small>') + toggle('koordinator_ubah_wilayah', 'Koordinator dapat ubah data wilayah', s.koordinator_ubah_wilayah) + toggle('kader_lihat_rekap', 'Kader dapat melihat rekap', s.kader_lihat_rekap) + toggle('operator_unduh_laporan', 'Operator dapat unduh laporan', s.operator_unduh_laporan) + '</div>' +
        '<div class="c"><b>Wilayah</b><small>Kel. Warakas, Kec. Tanjung Priok, Kota Adm. Jakarta Utara (RW 1-' + cfg.RW_MAX + ')</small><br><button class="btn o s" style="margin-top:6px" data-act="go" data-p="koor">Kelola koordinator</button></div>' +
        '<div class="c"><b>Tampilan</b><label>Ukuran huruf</label><select data-ch="font">' + ['Kecil', 'Normal', 'Besar'].map(function (f) { return '<option ' + (font === f ? 'selected' : '') + '>' + f + '</option>'; }).join('') + '</select>' + toggle('notifikasi', 'Notifikasi aktif', s.notifikasi) + '</div>' +
        '<div class="c"><b>Keamanan</b>' + toggle('dua_langkah', 'Verifikasi dua langkah', s.dua_langkah) + '<button class="btn o s" data-act="pwM">Ganti password</button></div>';
    }
  };

  /* --- Profil & Tentang --- */
  PG.profil = {
    view: function () {
      const s = S.user || {};
      return hd() + '<div class="c" style="text-align:center"><img class="av" style="width:84px;height:84px" src="' + IMG('av.jpg') + '" alt=""><h3>' + esc(s.nama) + '</h3><div>' + esc(s.jabatan || '') + '</div><small>' + esc(s.email) + '</small></div>' +
        '<div class="c"><button class="btn o" style="width:100%;margin-bottom:8px" data-act="eProf">' + ic('edit', 16) + ' Pengaturan Profil</button><button class="btn o" style="width:100%;margin-bottom:8px" data-act="pwM">' + ic('lock', 16) + ' Keamanan</button><button class="btn o" style="width:100%;margin-bottom:8px" data-act="go" data-p="set">Pengaturan Aplikasi</button><button class="btn r" style="width:100%" data-act="logoutAsk">' + ic('out', 16) + ' Keluar</button></div>';
    }
  };
  PG.tentang = {
    view: function () {
      return hd('Tentang Aplikasi') + '<div class="c" style="text-align:center"><img src="' + IMG('logo.png') + '" style="height:90px" alt="Logo"><h3>Pusat Data Pemantauan Jentik</h3><p>Kelurahan Warakas, Jakarta Utara</p><p><b>Versi ' + esc(cfg.VERSION) + '</b></p></div>';
    }
  };

  /* ===== TAMPILAN LOKAL (preferensi perangkat, bukan data server) ===== */
  const FONT_PX = { Kecil: '13px', Normal: '14px', Besar: '16px' };
  function getFont() { try { return localStorage.getItem('um_font') || 'Normal'; } catch (e) { return 'Normal'; } }
  function applyFont(f) { document.body.style.fontSize = FONT_PX[f] || FONT_PX.Normal; }
  function blockZoom() {
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (e) { document.addEventListener(e, function (x) { x.preventDefault(); }); });
    document.addEventListener('touchmove', function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    document.addEventListener('wheel', function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].indexOf(e.key) > -1) e.preventDefault(); });
    document.addEventListener('focusin', function (e) {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) setTimeout(function () { if (e.target.scrollIntoView) e.target.scrollIntoView({ block: 'center' }); }, 300);
    });
  }

  /* ===== AKSI (event delegation) ===== */
  const val = function (id) { return ($('#' + id) || {}).value || ''; };
  const fe = function (m) { const e = $('#fe'); if (e) e.textContent = m; };
  const actions = {
    go: function (d) { go(d.p, d.a); },
    back: back,
    tab: function (d) { tab(d.p); },
    reload: function () { draw(); },
    togglePw: function () { const p = $('#pw'); p.type = p.type === 'password' ? 'text' : 'password'; },
    closeM: closeM,

    async login(d, btn) {
      const em = val('em').trim(), pw = val('pw'), le = $('#le');
      if (!em || !pw) { le.textContent = 'Email dan password wajib diisi.'; return; }
      le.textContent = ''; busy(btn, 1);
      try {
        const r = await api.post('/auth/login', { email: em, password: pw });
        api.setSession(r); S.user = r.user; S.st = []; S.page = 'home'; draw();
      } catch (e) {
        le.textContent = e.status === 401 ? 'Email atau password salah.' : errMsg(e);
        busy(btn, 0);
      }
    },
    logoutAsk: function () {
      modal('<h3>Keluar aplikasi?</h3><div style="display:flex;gap:8px;margin-top:10px"><button class="btn o" style="flex:1" data-act="closeM">Batal</button><button class="btn r" style="flex:1" data-act="logout">Keluar</button></div>');
    },
    async logout() {
      try { await api.post('/auth/logout'); } catch (e) { /* tetap keluar di sisi klien */ }
      api.setToken(null); S.user = null; S.st = []; S.page = 'login'; closeM(); draw();
    },

    /* Koordinator */
    async dKoor(d) {
      try {
        const k = await api.get('/koordinator/' + encodeURIComponent(d.id));
        modal('<h3>' + esc(k.nama) + '</h3><p>Wilayah: RW ' + k.rw_dari + '-' + k.rw_sampai + '<br>Status: ' + esc(k.status) + '<br>Telepon: ' + esc(k.telepon) + '</p><label>Kader binaan</label>' +
          ((k.kader || []).map(function (x) { return '<div class="row">' + esc(x.nama) + ' <small>RW ' + esc(x.rw) + '</small></div>'; }).join('') || empty('Belum ada kader')) +
          '<button class="btn o" style="width:100%;margin-top:10px" data-act="closeM">Tutup</button>');
      } catch (e) { toast(errMsg(e)); }
    },
    fKoor: function (d) {
      const id = d && d.id, k = id ? (koorFind(id) || {}) : { nama: '', rw_dari: 1, rw_sampai: 1, status: 'Aktif', telepon: '' };
      modal('<h3>' + (id ? 'Edit' : 'Tambah') + ' Koordinator</h3><label>Nama</label><input id="fn" value="' + esc(k.nama) + '"><label>RW dari</label><input id="fa" type="number" min="1" max="' + cfg.RW_MAX + '" value="' + esc(k.rw_dari) + '"><label>RW sampai</label><input id="fb" type="number" min="1" max="' + cfg.RW_MAX + '" value="' + esc(k.rw_sampai) + '"><label>Telepon</label><input id="fh" type="tel" value="' + esc(k.telepon) + '"><label>Status</label><select id="fs">' +
        KSTAT.map(function (s) { return '<option ' + (k.status === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') + '</select><div class="er" id="fe" role="alert"></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn o" style="flex:1" data-act="closeM">Batal</button><button class="btn" style="flex:1" data-act="sKoor" data-id="' + (id || '') + '">Simpan</button></div>');
    },
    async sKoor(d, btn) {
      const o = { nama: val('fn').trim(), rw_dari: +val('fa'), rw_sampai: +val('fb'), telepon: val('fh').trim(), status: val('fs') };
      if (o.nama.length < 3) return fe('Nama minimal 3 karakter.');
      if (!o.rw_dari || !o.rw_sampai || o.rw_sampai < o.rw_dari || o.rw_sampai > cfg.RW_MAX) return fe('Rentang RW tidak valid (1-' + cfg.RW_MAX + ').');
      if (!/^[0-9\-+ ]{8,}$/.test(o.telepon)) return fe('Nomor telepon tidak valid.');
      busy(btn, 1);
      try {
        d.id ? await api.patch('/koordinator/' + encodeURIComponent(d.id), o) : await api.post('/koordinator', o);
        closeM(); toast('Data koordinator disimpan'); draw();
      } catch (e) { fe(errMsg(e)); busy(btn, 0); }
    },
    xKoor: function (d) {
      const k = koorFind(d.id) || {};
      modal('<h3>Hapus koordinator?</h3><p>Data ' + esc(k.nama) + ' akan dihapus.</p><div class="er" id="fe" role="alert"></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn o" style="flex:1" data-act="closeM">Batal</button><button class="btn r" style="flex:1" data-act="xKoorOk" data-id="' + esc(d.id) + '">Hapus</button></div>');
    },
    async xKoorOk(d, btn) {
      busy(btn, 1);
      try { await api.del('/koordinator/' + encodeURIComponent(d.id)); closeM(); toast('Data dihapus'); draw(); }
      catch (e) { fe(errMsg(e)); busy(btn, 0); }
    },

    /* Laporan */
    sort: function (d) { S.asc = S.sort === d.k ? -S.asc : 1; S.sort = d.k; const b = $('#pt'); if (b) b.innerHTML = lapTable(); },
    dLap: function (d) {
      const i = lapItem(d.id); if (!i || !i.tatanan) return;
      const t = pairs(i), s = tot(t);
      modal('<h3>Laporan Pengamatan Jentik Berkala</h3><p>' + esc(i.kader_nama) + ' • RW ' + esc(i.rw) + '<br><small>Dikirim ' + esc(i.jam || '-') + '</small></p><div class="tw" style="margin-top:8px"><table><tr><th>Tatanan</th><th>Jumlah Dikunjungi</th><th>Jumlah Ada Jentik</th></tr>' +
        TAT.map(function (n, k) { return '<tr><td style="text-align:left">' + (k + 1) + '. ' + n + '</td><td>' + t[k][0] + '</td><td>' + t[k][1] + '</td></tr>'; }).join('') + '</table></div>' +
        '<div class="sm" style="margin:10px 0 0;grid-template-columns:1fr 1fr"><div>Total Diperiksa<b>' + s.d + '</b></div><div>Jentik (+)<b>' + s.p + '</b></div><div>Jentik (-)<b>' + s.n + '</b></div><div style="background:#dcfce7">ABJ<b>' + fm(s.abj) + '%</b></div></div>' +
        '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn o" style="flex:1" data-act="closeM">Tutup</button><button class="btn" style="flex:1" data-act="expOne" data-id="' + esc(i.kader_id) + '">' + ic('dl', 16) + ' Ekspor</button></div>');
    },
    expOne: function (d) {
      const i = lapItem(d.id); if (!i || !i.tatanan) return;
      const t = pairs(i);
      dlCSV('laporan-' + i.kader_id + '.csv', [['Tatanan', 'Dikunjungi', 'Ada Jentik']].concat(TAT.map(function (n, k) { return [n, t[k][0], t[k][1]]; })));
    },
    expLap: function () {
      const rows = lapRows().filter(function (r) { return r.t; }).map(function (r, n) {
        return [n + 1, r.i.kader_nama, r.i.rw].concat([].concat.apply([], pairs(r.i)), [r.t.d, r.t.p, r.t.n, r.t.abj]);
      });
      dlCSV('laporan-jentik-' + S.tanggal + '.csv', [lapCSVHead].concat(rows));
    },

    /* Notifikasi */
    async nDetail(d) {
      const n = (D || []).find(function (x) { return String(x.id) === String(d.id); }); if (!n) return;
      modal('<h3>' + esc(n.judul) + '</h3><small>' + esc(n.waktu) + '</small><p style="margin:10px 0">' + esc(n.isi) + '</p><button class="btn" style="width:100%" data-act="nTutup">Tutup</button>');
      if (!n.dibaca) { try { await api.post('/notifikasi/' + encodeURIComponent(d.id) + '/baca'); n.dibaca = true; } catch (e) { /* abaikan */ } }
    },
    nTutup: function () { closeM(); rerender(); refreshBadges(); },
    async bacaSemua(d, btn) {
      busy(btn, 1);
      try { await api.post('/notifikasi/baca-semua'); toast('Semua notifikasi dibaca'); draw(); }
      catch (e) { toast(errMsg(e)); busy(btn, 0); }
    },

    /* Rekap */
    rekapTab: function (d) { S.tab = d.v; draw(); },
    expRekap: function () {
      if (!D) return;
      dlCSV('rekap-' + S.tab + '-' + S.ps + '.csv', [['Kelompok', 'Diperiksa', 'Jentik (+)', 'ABJ %']].concat(rekapRows(D.items)));
    },

    /* Pesan */
    async kirim(d, el) {
      const i = $('#mi'), t = i.value.trim(); if (!t) return;
      i.disabled = true;
      try {
        const m = await api.post('/pesan/' + encodeURIComponent(S.arg), { teks: t });
        D.pesan.push({ dari_saya: true, teks: m.teks || t, waktu: m.waktu || new Date().toTimeString().slice(0, 5) });
        $('#cm').innerHTML = chatMsgs(D.pesan); i.value = '';
      } catch (e) { toast(errMsg(e)); }
      i.disabled = false; i.focus();
    },

    /* Bantuan */
    cariFaq: function () {
      const i = $('#aq'), q = i.value.trim(); if (!q) return;
      const words = q.toLowerCase().split(/\W+/).filter(function (w) { return w.length > 2; });
      const f = FAQ.find(function (x) { return words.some(function (w) { return (x[0] + ' ' + x[1]).toLowerCase().indexOf(w) > -1; }); });
      $('#as').innerHTML += '<div class="bub me">' + esc(q) + '</div><div class="bub th2">' + (f ? esc(f[1]) : 'Belum ada panduan yang cocok. Coba kata kunci: ABJ, tatanan, laporan, status.') + '</div>';
      i.value = '';
    },

    /* Pengaturan & akun */
    aUser: function () {
      modal('<h3>Tambah Pengguna</h3><label>Nama</label><input id="un"><label>Email</label><input id="ue" type="email"><label>Peran</label><select id="ur"><option>Operator</option><option>Administrator</option></select><div class="er" id="fe" role="alert"></div><button class="btn" style="width:100%;margin-top:12px" data-act="sUser">Simpan</button>');
    },
    async sUser(d, btn) {
      const n = val('un').trim(), e = val('ue').trim();
      if (n.length < 3) return fe('Nama minimal 3 karakter.');
      if (!/^\S+@\S+\.\S+$/.test(e)) return fe('Email tidak valid.');
      busy(btn, 1);
      try { await api.post('/pengguna', { nama: n, email: e, peran: val('ur') }); closeM(); toast('Pengguna ditambahkan'); draw(); }
      catch (x) { fe(errMsg(x)); busy(btn, 0); }
    },
    async xUser(d) {
      if (!window.confirm('Hapus pengguna ini?')) return;
      try { await api.del('/pengguna/' + encodeURIComponent(d.id)); toast('Pengguna dihapus'); draw(); }
      catch (e) { toast(errMsg(e)); }
    },
    eProf: function () {
      const s = S.user || {};
      modal('<h3>Ubah Profil</h3><label>Nama</label><input id="pn" value="' + esc(s.nama) + '"><label>Email</label><input id="pe" type="email" value="' + esc(s.email) + '"><div class="er" id="fe" role="alert"></div><button class="btn" style="width:100%;margin-top:12px" data-act="sProf">Simpan</button>');
    },
    async sProf(d, btn) {
      const n = val('pn').trim(), e = val('pe').trim();
      if (n.length < 3) return fe('Nama minimal 3 karakter.');
      if (!/^\S+@\S+\.\S+$/.test(e)) return fe('Email tidak valid.');
      busy(btn, 1);
      try { S.user = Object.assign({}, S.user, await api.patch('/me', { nama: n, email: e })); closeM(); toast('Profil disimpan'); draw(); }
      catch (x) { fe(errMsg(x)); busy(btn, 0); }
    },
    pwM: function () {
      modal('<h3>Ganti Password</h3><label>Password saat ini</label><input id="p0" type="password" autocomplete="current-password"><label>Password baru</label><input id="p1" type="password" autocomplete="new-password"><label>Ulangi password baru</label><input id="p2" type="password" autocomplete="new-password"><div class="er" id="fe" role="alert"></div><button class="btn" style="width:100%;margin-top:12px" data-act="sPw">Simpan</button>');
    },
    async sPw(d, btn) {
      if (!val('p0')) return fe('Password saat ini wajib diisi.');
      if (val('p1').length < 8) return fe('Password baru minimal 8 karakter.');
      if (val('p1') !== val('p2')) return fe('Password tidak sama.');
      busy(btn, 1);
      try { await api.post('/me/password', { password_lama: val('p0'), password_baru: val('p1') }); closeM(); toast('Password diganti'); }
      catch (x) { fe(errMsg(x)); busy(btn, 0); }
    }
  };

  /* input/search (debounce) */
  const onInput = {
    koorQ: deb(function (el) { S.q = el.value; reloadKoor(); }),
    lapQ: deb(function (el) { S.q = el.value; reloadLap(); })
  };
  /* select/checkbox/date */
  const onChange = {
    koorF: function (el) { S.f = el.value; reloadKoor(); },
    lapTgl: function (el) { S.tanggal = el.value || isoToday(); reloadLap(); },
    lapRw: function (el) { S.rw = el.value; reloadLap(); },
    lapKo: function (el) { S.ko = el.value; reloadLap(); },
    rwTgl: function (el) { S.tanggal = el.value || isoToday(); draw(); },
    rwRw: function (el) { S.rw = el.value; rerender(); },
    rekapPer: function (el) { S.ps = el.value; draw(); },
    font: function (el) { try { localStorage.setItem('um_font', el.value); } catch (e) { /* abaikan */ } applyFont(el.value); toast('Tampilan disimpan'); },
    async toggle(el) {
      const want = el.checked, body = {}; body[el.dataset.key] = want; el.disabled = true;
      try { await api.patch('/pengaturan', body); toast('Pengaturan disimpan'); }
      catch (e) { el.checked = !want; toast(errMsg(e)); }
      el.disabled = false;
    }
  };

  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]');
    if (el) { const f = actions[el.dataset.act]; if (f) f(el.dataset, el, e); }
    else if (e.target.id === 'mo') closeM();
  });
  document.addEventListener('input', function (e) {
    const el = e.target.closest('[data-in]'); if (el && onInput[el.dataset.in]) onInput[el.dataset.in](el);
  });
  document.addEventListener('change', function (e) {
    const el = e.target.closest('[data-ch]'); if (el && onChange[el.dataset.ch]) onChange[el.dataset.ch](el);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    const el = e.target.closest('[data-enter]');
    if (el && actions[el.dataset.enter]) { e.preventDefault(); actions[el.dataset.enter](el.dataset, el, e); }
  });

  /* ===== BOOT ===== */
  (async function boot() {
    applyFont(getFont()); blockZoom();
    let bootErr = '';
    if (api.hasToken()) {
      try { S.user = await api.get('/me'); S.page = 'home'; }
      catch (e) {
        S.user = null;
        if (e.status === 401 || e.status === 403) api.setToken(null);   // sesi ditolak server
        else bootErr = errMsg(e);                                       // jaringan/server bermasalah: token dipertahankan
      }
    }
    draw();
    if (bootErr) toast(bootErr);
  })();
})();
