/* All browser storage goes through this file. Slide drafts use IndexedDB, which holds far more than Local Storage. */
window.ECOTEC = window.ECOTEC || {};

(function () {
  var big = {};
  function full(key) { return ECOTEC.config.storagePrefix + key; }
  function isDraft(key) { return /^draft[1-7]$/.test(key); }
  function db(mode, work) {
    return new Promise(function (ok, fail) {
      var open = indexedDB.open("ecotecPortal", 1);
      open.onupgradeneeded = function () { open.result.createObjectStore("drafts"); };
      open.onerror = function () { fail(open.error); };
      open.onsuccess = function () {
        var tx = open.result.transaction("drafts", mode), req = work(tx.objectStore("drafts"));
        tx.oncomplete = function () { open.result.close(); ok(req.result); };
        tx.onabort = tx.onerror = function () { open.result.close(); fail(tx.error); };
      };
    });
  }
  function reload(key) {
    return db("readonly", function (s) { return s.get(key); }).then(function (text) { if (text) { big[key] = text; } }).catch(function () {});
  }
  function save(key, text) {
    big[key] = text;
    db("readwrite", function (s) { return s.put(text, key); }).then(function () {
      localStorage.setItem(full(key), String(Date.now())); /* tells other windows to reload */
    }).catch(function () { window.dispatchEvent(new Event("ecotec-savefail")); });
  }

  ECOTEC.store = {
    get: function (key, fallback) {
      try {
        if (isDraft(key) && big[key]) { return JSON.parse(big[key]); }
        var raw = localStorage.getItem(full(key));
        if (raw === null) { return fallback; }
        var value = JSON.parse(raw);
        return isDraft(key) && !Array.isArray(value) ? fallback : value;
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try {
        if (isDraft(key)) { save(key, JSON.stringify(value)); } else { localStorage.setItem(full(key), JSON.stringify(value)); }
        return true;
      } catch (e) { return false; }
    },
    remove: function (key) {
      try { localStorage.removeItem(full(key)); return true; } catch (e) { return false; }
    },
    reload: reload
  };

  ECOTEC.ready = Promise.all([1, 2, 3, 4, 5, 6, 7].map(function (n) { return reload("draft" + n); })).then(function () {
    /* Move drafts saved by the earlier version. */
    for (var n = 1; n <= 7; n++) {
      var old = localStorage.getItem(full("draft" + n));
      if (old && old.charAt(0) === "[" && !big["draft" + n]) { save("draft" + n, old); }
    }
    if (location.hash.indexOf("#/presentation") === 0) { window.dispatchEvent(new Event("hashchange")); }
  });
})();
