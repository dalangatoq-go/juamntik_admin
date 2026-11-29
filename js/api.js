/* Lapisan akses data (HTTP client). Seluruh komunikasi ke server lewat file ini.
   Backend: Supabase Edge Function `api`. Sesi memakai access token (Bearer) + refresh token;
   access token yang kedaluwarsa diperbarui otomatis lewat POST /auth/refresh, lalu permintaan diulang sekali. */
(function (w) {
  'use strict';
  const cfg = w.APP_CONFIG;
  const KEY_T = 'um_token', KEY_R = 'um_refresh';
  // Endpoint auth tidak memicu refresh/penutupan sesi otomatis.
  const AUTH_PATHS = { '/auth/login': 1, '/auth/refresh': 1, '/auth/logout': 1 };
  let token = null, refreshToken = null, refreshing = null;
  try { token = sessionStorage.getItem(KEY_T); refreshToken = sessionStorage.getItem(KEY_R); } catch (e) { /* storage dinonaktifkan */ }

  class ApiError extends Error {
    constructor(message, status, data) { super(message); this.status = status; this.data = data; }
  }

  function keep(k, v) {
    try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) { /* abaikan */ }
  }
  // s = respons login/refresh: { token, refresh_token }. null = hapus sesi.
  function setSession(s) {
    token = (s && s.token) || null;
    refreshToken = (s && s.refresh_token) || null;
    keep(KEY_T, token); keep(KEY_R, refreshToken);
  }
  function setToken(t) { setSession(t ? { token: t, refresh_token: refreshToken } : null); }

  /* Satu kali permintaan HTTP, tanpa logika sesi. */
  async function send(method, path, opts) {
    opts = opts || {};
    const url = new URL(cfg.API_BASE.replace(/\/$/, '') + path, w.location.href);
    if (opts.query) {
      Object.keys(opts.query).forEach(function (k) {
        const v = opts.query[k];
        if (v !== '' && v != null) url.searchParams.set(k, v);
      });
    }
    const headers = { Accept: 'application/json' };
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    if (token && !AUTH_PATHS[path]) headers.Authorization = 'Bearer ' + token;

    const ctl = new AbortController();
    const timer = setTimeout(function () { ctl.abort(); }, cfg.TIMEOUT_MS);
    let res;
    try {
      res = await fetch(url, {
        method: method,
        headers: headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: ctl.signal
      });
    } catch (e) {
      throw new ApiError(e.name === 'AbortError' ? 'Permintaan melebihi batas waktu.' : 'Tidak dapat terhubung ke server.', 0);
    } finally {
      clearTimeout(timer);
    }
    let data = null;
    if (res.status !== 204) { try { data = await res.json(); } catch (e) { /* bukan JSON */ } }
    return { res: res, data: data };
  }

  /* Perbarui access token. Satu proses sekaligus agar refresh token (yang berotasi) tidak terpakai ganda. */
  function refresh() {
    if (!refreshToken) return Promise.resolve(false);
    if (!refreshing) {
      refreshing = send('POST', '/auth/refresh', { body: { refresh_token: refreshToken } })
        .then(function (r) {
          if (r.res.ok && r.data && r.data.token) { setSession(r.data); return true; }
          if (r.res.status === 401) setSession(null);   // refresh token ditolak: sesi benar-benar habis
          return false;
        }, function () { return false; })               // gangguan jaringan: sesi dipertahankan
        .then(function (ok) { refreshing = null; return ok; });
    }
    return refreshing;
  }

  async function request(method, path, opts) {
    const used = token;
    let r = await send(method, path, opts);

    if (r.res.status === 401 && !AUTH_PATHS[path]) {
      // Token sudah diganti proses lain (refresh barusan) → cukup ulangi; selain itu, refresh dulu.
      const renewed = (token && token !== used) || await refresh();
      if (renewed) r = await send(method, path, opts);
      if (r.res.status === 401) {
        setSession(null);
        w.dispatchEvent(new Event('um:unauthorized'));
      }
    }
    if (!r.res.ok) {
      throw new ApiError((r.data && r.data.message) || ('Permintaan gagal (' + r.res.status + ').'), r.res.status, r.data);
    }
    // Dukung respons polos maupun amplop { data: ... }
    const d = r.data;
    return d && d.data !== undefined && Object.keys(d).length === 1 ? d.data : d;
  }

  w.Api = {
    ApiError: ApiError,
    setSession: setSession,
    setToken: setToken,
    hasToken: function () { return !!token; },
    get: function (p, query) { return request('GET', p, { query: query }); },
    post: function (p, body) { return request('POST', p, { body: body === undefined ? {} : body }); },
    patch: function (p, body) { return request('PATCH', p, { body: body }); },
    del: function (p) { return request('DELETE', p); }
  };
})(window);
