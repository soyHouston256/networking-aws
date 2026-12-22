/*
 * Shim local del runtime de artefactos.
 * Implementa solo lo que usa index.html:
 *   window.claude.use('db')        -> db.doc(path).get() / .set(data)   (localStorage)
 *   window.claude.use('user')      -> user.id()                          (id local fijo)
 *   window.claude.use('downloads') -> downloads.save({filename, data})   (descarga del navegador)
 * window.claude.hot no se define: la página arranca con start({}) y usa su propio localStorage.
 */
(function () {
  'use strict';
  var PREFIX = 'sala-cableado-v8:db:';
  var USER_ID = 'local';
  var SEED_URL = 'data/seed.json';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  // Carga data/seed.json una sola vez, cuando la base local está vacía.
  var seeded = null;
  function ensureSeed() {
    if (seeded) return seeded;
    seeded = (async function () {
      if (lsGet(PREFIX + '__seeded')) return;
      try {
        var r = await fetch(SEED_URL, { cache: 'no-store' });
        if (r.ok) {
          var seed = await r.json();
          var docs = (seed && seed.docs) || {};
          Object.keys(docs).forEach(function (path) {
            // Los documentos por usuario se reasignan al usuario local.
            var p = path.replace(/^data\/users\/[^/]+\//, 'data/users/' + USER_ID + '/');
            if (lsGet(PREFIX + p) == null) lsSet(PREFIX + p, JSON.stringify(docs[path]));
          });
        }
      } catch (e) { /* sin seed: se arranca vacío */ }
      lsSet(PREFIX + '__seeded', '1');
    })();
    return seeded;
  }

  function makeDoc(path) {
    var key = PREFIX + path;
    return {
      id: path.split('/').pop(),
      path: path,
      get: async function () {
        await ensureSeed();
        var raw = lsGet(key), data = null;
        try { data = raw == null ? null : JSON.parse(raw); } catch (e) { data = null; }
        return {
          exists: data != null,
          id: path.split('/').pop(),
          data: function () { return data; },
          // fromCache: true -> la página muestra "Avance guardado solo en este navegador."
          metadata: { fromCache: true }
        };
      },
      set: async function (data) {
        await ensureSeed();
        if (!lsSet(key, JSON.stringify(data))) throw new Error('storage');
      },
      delete: async function () { try { localStorage.removeItem(key); } catch (e) {} }
    };
  }

  var db = { doc: makeDoc };
  var user = { id: async function () { return USER_ID; } };
  var downloads = {
    save: async function (opts) {
      opts = opts || {};
      var data = opts.data, name = opts.filename || 'descarga';
      var blob = data instanceof Blob ? data : new Blob([data == null ? '' : data], {
        type: /\.svg$/i.test(name) ? 'image/svg+xml' : 'application/octet-stream'
      });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
  };

  var caps = { db: db, user: user, downloads: downloads };
  window.claude = window.claude || {};
  window.claude.use = function (name) {
    if (caps[name]) return Promise.resolve(caps[name]);
    var e = new Error('Capacidad no disponible en la versión independiente: ' + name);
    e.code = 'unavailable';
    return Promise.reject(e);
  };
})();
