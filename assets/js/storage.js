/* All Local Storage access goes through this file. */
window.ECOTEC = window.ECOTEC || {};

ECOTEC.store = {
  get: function (key, fallback) {
    try {
      var raw = localStorage.getItem(ECOTEC.config.storagePrefix + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  set: function (key, value) {
    try {
      localStorage.setItem(ECOTEC.config.storagePrefix + key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  },
  remove: function (key) {
    try {
      localStorage.removeItem(ECOTEC.config.storagePrefix + key);
      return true;
    } catch (e) {
      return false;
    }
  }
};
