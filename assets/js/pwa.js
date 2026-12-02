/* UMANTIK Warakas: PWA (install, izin, pull-to-refresh tanpa kembali ke splash) */
(function () {
  'use strict';

  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var DAY = 86400000;
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------- Service worker ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('SW gagal:', e); });
    });
  }

  /* ---------- Util popup ---------- */
  function sheet(html) {
    var bg = document.createElement('div');
    bg.className = 'um-sheet-bg';
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.innerHTML = '<div class="um-sheet">' + html + '</div>';
    document.body.appendChild(bg);
    requestAnimationFrame(function () { bg.classList.add('show'); });
    function close() {
      bg.classList.remove('show');
      setTimeout(function () { bg.remove(); if (typeof close.after === 'function') close.after(); }, 220);
    }
    bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    return { el: bg, close: close };
  }
  var busy = false;
  var queue = [];
  function run(fn) {
    if (busy) { queue.push(fn); return; }
    busy = true;
    fn(function done() { busy = false; var n = queue.shift(); if (n) setTimeout(function () { run(n); }, 300); });
  }

  /* ---------- Popup install PWA ---------- */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    scheduleInstall();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    LS.set('um_installed', '1');
    var s = document.querySelector('.um-sheet-bg[data-kind="install"]');
    if (s) s.remove();
  });

  function installAllowed(force) {
    if (isStandalone || LS.get('um_installed')) return false;
    if (force) return true;
    var t = parseInt(LS.get('um_install_dismissed') || '0', 10);
    return !t || Date.now() - t > 7 * DAY;
  }

  function showInstall(force) {
    if (!installAllowed(force)) return;
    if (!deferred && !isIOS) return; // browser belum menawarkan install
    run(function (done) {
      var iosSteps = '<ol class="um-steps"><li>Ketuk tombol <b>Bagikan</b> di Safari.</li><li>Pilih <b>Tambah ke Layar Utama</b>.</li><li>Ketuk <b>Tambah</b>.</li></ol>';
      var s = sheet(
        '<div class="um-head"><img src="assets/icons/icon-192.png" alt="">' +
        '<div><h3>Pasang UMANTIK di perangkat</h3><p>Buka lebih cepat dari layar utama, tampil layar penuh, dan tetap bisa dibuka saat koneksi lemah.</p></div></div>' +
        (isIOS && !deferred ? iosSteps : '') +
        '<div class="um-actions"><button class="um-btn ghost" data-a="later">Nanti</button>' +
        (isIOS && !deferred ? '<button class="um-btn" data-a="later">Mengerti</button>' : '<button class="um-btn" data-a="install">Pasang</button>') +
        '</div>'
      );
      s.el.setAttribute('data-kind', 'install');
      s.close.after = done;
      s.el.addEventListener('click', function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-a');
        if (a === 'later') { LS.set('um_install_dismissed', String(Date.now())); s.close(); }
        if (a === 'install' && deferred) {
          var p = deferred; deferred = null;
          p.prompt();
          p.userChoice.then(function (c) {
            if (c.outcome !== 'accepted') LS.set('um_install_dismissed', String(Date.now()));
            s.close();
          });
        }
      });
    });
  }

  var installTimer;
  function scheduleInstall() {
    clearTimeout(installTimer);
    installTimer = setTimeout(function () { showInstall(false); }, 4000);
  }
  if (isIOS && !isStandalone) scheduleInstall();

  /* ---------- Popup perizinan ---------- */
  var PERMS = [
    { id: 'notifications', name: 'Notifikasi', desc: 'Kabar terbaru dan pengingat dari UMANTIK.',
      supported: function () { return 'Notification' in window; },
      state: function () { return Notification.permission === 'default' ? 'prompt' : Notification.permission; },
      ask: function () { return Notification.requestPermission(); } },
    { id: 'geolocation', name: 'Lokasi', desc: 'Mencatat lokasi saat Anda mengirim laporan.',
      supported: function () { return 'geolocation' in navigator; },
      ask: function () {
        return new Promise(function (res) {
          navigator.geolocation.getCurrentPosition(function () { res('granted'); },
            function (err) { res(err.code === 1 ? 'denied' : 'prompt'); }, { timeout: 15000 });
        });
      } },
    { id: 'camera', name: 'Kamera', desc: 'Mengambil foto sebagai lampiran.',
      supported: function () { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
      ask: function () {
        return navigator.mediaDevices.getUserMedia({ video: true }).then(function (st) {
          st.getTracks().forEach(function (t) { t.stop(); });
          return 'granted';
        }).catch(function (err) { return err && err.name === 'NotAllowedError' ? 'denied' : 'prompt'; });
      } }
  ];

  function queryState(p) {
    if (p.state) return Promise.resolve(p.state());
    var name = p.id === 'camera' ? 'camera' : p.id;
    if (!navigator.permissions || !navigator.permissions.query) return Promise.resolve('prompt');
    return navigator.permissions.query({ name: name }).then(function (r) { return r.state; }).catch(function () { return 'prompt'; });
  }

  function label(st) {
    return st === 'granted' ? ['Aktif', 'ok'] : st === 'denied' ? ['Diblokir', 'no'] : ['Izinkan', ''];
  }

  function showPermissions(force) {
    var list = PERMS.filter(function (p) { return p.supported(); });
    if (!list.length) return;
    if (!force) {
      var t = parseInt(LS.get('um_perm_dismissed') || '0', 10);
      if (t && Date.now() - t < 3 * DAY) return;
    }
    Promise.all(list.map(queryState)).then(function (states) {
      if (!force && states.every(function (s) { return s !== 'prompt'; })) return;
      run(function (done) {
        var rows = list.map(function (p, i) {
          var l = label(states[i]);
          return '<li><div class="t"><b>' + p.name + '</b><span>' + p.desc + '</span></div>' +
            '<button class="st ' + l[1] + '" data-p="' + p.id + '"' + (states[i] !== 'prompt' ? ' disabled' : '') + ' style="border:0;cursor:pointer">' + l[0] + '</button></li>';
        }).join('');
        var s = sheet(
          '<div class="um-head"><div><h3>Izinkan akses yang dibutuhkan</h3>' +
          '<p>Anda bisa mengubahnya kapan saja lewat pengaturan browser atau perangkat.</p></div></div>' +
          '<ul class="um-perm">' + rows + '</ul>' +
          '<div class="um-actions"><button class="um-btn" data-a="close">Selesai</button></div>' +
          '<p class="um-note">Izin yang diblokir harus diaktifkan lewat pengaturan situs di browser.</p>'
        );
        s.close.after = done;
        s.el.addEventListener('click', function (e) {
          var el = e.target;
          if (el.getAttribute('data-a') === 'close') { LS.set('um_perm_dismissed', String(Date.now())); s.close(); return; }
          var id = el.getAttribute('data-p');
          if (!id) return;
          var p = list.filter(function (x) { return x.id === id; })[0];
          el.disabled = true; el.textContent = 'Menunggu…';
          Promise.resolve(p.ask()).then(function (res) {
            var l = label(res === 'granted' ? 'granted' : res === 'denied' ? 'denied' : 'prompt');
            el.className = 'st ' + l[1]; el.textContent = l[0];
            el.disabled = res !== 'prompt';
          });
        });
      });
    });
  }

  /* ---------- Pull-to-refresh (tanpa reload / splash) ---------- */
  var ptr = document.createElement('div');
  ptr.id = 'um-ptr';
  ptr.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>';
  var THRESH = 70, startY = 0, pull = 0, tracking = false, refreshing = false, scroller = null;

  function scrollTopOf(el) {
    while (el && el !== document.body && el !== document.documentElement) {
      var cs = getComputedStyle(el);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight) return el.scrollTop;
      el = el.parentElement;
    }
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }
  function place(y, op) {
    var top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0);
    ptr.style.transform = 'translateY(' + (y - 60 + 12) + 'px) rotate(' + (y * 4) + 'deg)';
    ptr.style.opacity = op;
  }
  document.addEventListener('touchstart', function (e) {
    if (refreshing || e.touches.length !== 1) return;
    if (document.querySelector('.um-sheet-bg')) return;
    scroller = e.target;
    tracking = scrollTopOf(scroller) <= 0;
    startY = e.touches[0].clientY; pull = 0;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!tracking || refreshing) return;
    var dy = e.touches[0].clientY - startY;
    if (dy <= 0) { tracking = dy === 0 ? tracking : false; return; }
    if (scrollTopOf(scroller) > 0) { tracking = false; return; }
    pull = Math.min(dy * 0.5, 110);
    if (e.cancelable) e.preventDefault(); // cegah refresh bawaan browser
    if (!ptr.parentNode) document.body.appendChild(ptr);
    place(pull, Math.min(pull / THRESH, 1));
  }, { passive: false });
  document.addEventListener('touchend', function () {
    if (!tracking) return;
    tracking = false;
    if (pull >= THRESH) doRefresh(); else reset();
  });
  document.addEventListener('touchcancel', function () { tracking = false; reset(); });

  function reset() {
    ptr.classList.remove('spin');
    ptr.style.transition = 'transform .2s ease, opacity .2s ease';
    ptr.style.transform = 'translateY(-60px)'; ptr.style.opacity = 0;
    setTimeout(function () { ptr.style.transition = ''; refreshing = false; if (ptr.parentNode) ptr.remove(); }, 220);
  }
  function doRefresh() {
    refreshing = true;
    ptr.classList.add('spin');
    ptr.style.transition = 'transform .15s ease';
    ptr.style.transform = 'translateY(' + (THRESH * 0.5 - 20) + 'px)';
    var finished = false;
    function finish() { if (finished) return; finished = true; setTimeout(reset, 250); }
    var task;
    try {
      if (typeof window.UMANTIK_onRefresh === 'function') task = window.UMANTIK_onRefresh();
    } catch (err) { console.warn(err); }
    // Aplikasi juga bisa mendengarkan event ini dan memanggil detail.done()
    document.dispatchEvent(new CustomEvent('umantik:refresh', { detail: { done: finish } }));
    Promise.resolve(task).then(finish, finish);
    setTimeout(finish, 8000); // batas aman
  }

  /* ---------- Pemicu awal ---------- */
  window.addEventListener('load', function () {
    setTimeout(function () { showPermissions(false); }, 3500);
  });
  window.UmantikPWA = {
    showInstall: function () { showInstall(true); },
    showPermissions: function () { showPermissions(true); }
  };
})();
